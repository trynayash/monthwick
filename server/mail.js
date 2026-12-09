// Email: owner notifications, newsletter confirmation and approved outreach.
// Outreach rules live here, not in the agent: a draft is only ever sent after a human approved it,
// never to a suppressed address, never past the daily cap, and always with a working unsubscribe link
// plus the sender's postal address (CAN-SPAM / GDPR / India IT rules expect both).
import nodemailer from 'nodemailer';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { getDraft, getProspect, isSuppressed, setDraftStatus, setProspectStatus, sentTodayCount, suppress } from './db.js';

const env = process.env;
export const BASE_URL = (env.BASE_URL || 'http://localhost:8787').replace(/\/$/, '');
// One address for everything: shown on the site, receives the owner's alerts and gets replies.
export const CONTACT = env.CONTACT_EMAIL || 'yashsuthar.dev@gmail.com';
const OWNER = env.OWNER_EMAIL || CONTACT;
const FROM = env.MAIL_FROM || `Monthwick <${CONTACT}>`;
const DAILY_LIMIT = Number(env.OUTREACH_DAILY_LIMIT || 25);

// Secret for signing unsubscribe links. Set APP_SECRET in production (required on Vercel, where the disk is
// read-only); on a normal server one is created once in data/.secret.
let SECRET;
function appSecret() {
  if (SECRET) return SECRET;
  if (env.APP_SECRET) return (SECRET = env.APP_SECRET);
  const f = resolve(/*turbopackIgnore: true*/ 'data/.secret');
  try {
    if (!existsSync(f)) writeFileSync(f, randomBytes(32).toString('hex'), { mode: 0o600 });
    return (SECRET = readFileSync(f, 'utf8').trim());
  } catch { throw new Error('Set APP_SECRET (a long random string) in the environment settings.'); }
}

export const mailConfigured = () => !!(env.SMTP_URL || env.SMTP_HOST || env.MAIL_TRANSPORT === 'json');

let transport;
function tx() {
  if (transport) return transport;
  if (env.MAIL_TRANSPORT === 'json') transport = nodemailer.createTransport({ jsonTransport: true });
  else if (env.SMTP_URL) transport = nodemailer.createTransport(env.SMTP_URL);
  else if (env.SMTP_HOST) transport = nodemailer.createTransport({
    host: env.SMTP_HOST, port: Number(env.SMTP_PORT || 587), secure: env.SMTP_SECURE === 'true',
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined
  });
  else throw new Error('Email is not set up. Add SMTP_URL (or SMTP_HOST, SMTP_USER, SMTP_PASS) to .env');
  return transport;
}

/* Signed one-click unsubscribe for people who never signed up (outreach recipients). */
const sign = s => createHmac('sha256', appSecret()).update(s).digest('base64url').slice(0, 22);
export function unsubToken(email) { const e = Buffer.from(email.toLowerCase()).toString('base64url'); return `${e}.${sign(e)}`; }
export function readUnsubToken(t) {
  const [e, sig] = String(t || '').split('.');
  if (!e || !sig) return null;
  const want = Buffer.from(sign(e)), got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  return Buffer.from(e, 'base64url').toString('utf8');
}

/** An email to the owner with files attached (the weekly backup). Throws when email is off or sending fails. */
export const ownerAddress = () => OWNER;
export async function mailOwner(subject, text, attachments = []) {
  await tx().sendMail({ from: FROM, to: OWNER, subject: `[Monthwick] ${subject}`, text, attachments });
}

export async function notifyOwner(subject, text) {
  if (!mailConfigured()) return false;
  try { await tx().sendMail({ from: FROM, to: OWNER, subject: `[Monthwick] ${String(subject).replace(/\s+/g, ' ').slice(0, 200)}`, text }); return true; }
  catch (e) { console.error('notifyOwner failed:', e.message); return false; }
}

export async function sendConfirm(email, token) {
  if (!mailConfigured()) return false;
  const url = `${BASE_URL}/s/confirm/${token}`;
  await tx().sendMail({
    from: FROM, to: email, subject: 'Confirm your Monthwick letter',
    text: `One click to confirm: ${url}\n\nOne short email a week: new tools, real numbers from the platform, nothing else.\nIf this wasn't you, ignore this email and nothing happens.`,
    list: { unsubscribe: `${BASE_URL}/s/unsub/${token}` }
  });
  return true;
}

function footer(email) {
  const addr = env.MAIL_POSTAL_ADDRESS || '';
  return `\n\n--\n${addr ? addr + '\n' : ''}Not interested? One click and you will not hear from us again: ${BASE_URL}/u/${unsubToken(email)}`;
}

/** Send one approved email draft. Throws with a plain reason when any rule blocks it. */
export async function sendDraft(id) {
  const d = await getDraft(id);
  if (!d) throw new Error('Draft not found');
  if (d.channel !== 'email') throw new Error('Only email drafts are sent from here. Social posts are posted by you, from the queue.');
  if (d.status !== 'approved') throw new Error('Approve the draft before sending it');
  const p = d.prospect_id ? await getProspect(d.prospect_id) : null;
  const to = p?.email;
  if (!to) throw new Error('This draft has no recipient with an email address');
  if (await isSuppressed(to) || p.status === 'do_not_contact') { await setDraftStatus(id, 'failed', { error: 'Recipient opted out' }); throw new Error('Recipient opted out, not sent'); }
  if (await sentTodayCount() >= DAILY_LIMIT) throw new Error(`Daily cap of ${DAILY_LIMIT} outreach emails reached. Try again tomorrow.`);
  if (!env.MAIL_POSTAL_ADDRESS && env.MAIL_TRANSPORT !== 'json') throw new Error('Set MAIL_POSTAL_ADDRESS in .env first. Cold email must carry a real postal address.');
  const subject = d.meta?.subject || d.title || 'Quick note from Monthwick';
  try {
    await tx().sendMail({
      from: FROM, to, subject, text: d.body + footer(to), replyTo: env.MAIL_REPLY_TO || CONTACT,
      list: { unsubscribe: { url: `${BASE_URL}/u/${unsubToken(to)}`, comment: 'Unsubscribe' } }
    });
  } catch (e) {
    await setDraftStatus(id, 'failed', { error: e.message });
    throw e;
  }
  await setDraftStatus(id, 'sent');
  await setProspectStatus(p.id, 'contacted');
  return { to, subject };
}

export { suppress };
