// Server-rendered building blocks for the content pages (/tools, /methodology, /about, /compare/*).
// No motion wrappers: every word is in the first paint, for readers and for crawlers. Movement is CSS only
// (globals.css: .rise on load; data-rv="up" as each section scrolls in, via components/scroll-reveal.tsx).
import type { ReactNode } from 'react';
import { Footer } from './closing';
import { Nav } from './nav';
import { Arrow } from './ui';

export function ContentPage({ children, jsonLd }: { children: ReactNode; jsonLd?: string }) {
  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      <Nav />
      <main id="main" className="rails">{children}</main>
      <Footer />
    </>
  );
}

export function Crumbs({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-soft">
      {items.map(([label, href], i) => (
        <span key={label} className="flex items-center gap-2">
          {href ? <a href={href} className="hover:text-ink">{label}</a> : <span aria-current="page" className="text-ink">{label}</span>}
          {i < items.length - 1 && <span aria-hidden="true" className="text-soft">/</span>}
        </span>
      ))}
    </nav>
  );
}

export function Hero({ crumbs, label, title, children }: { crumbs: [string, string?][]; label: string; title: ReactNode; children?: ReactNode }) {
  return (
    <section className="pb-14 pt-28 sm:pt-36">
      <div className="wrap rise">
        <Crumbs items={crumbs} />
        <p className="mt-8 flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.06em] text-mute"><span className="size-1.5 rounded-[1px] bg-accent" />{label}</p>
        <h1 className="mt-5 max-w-[22ch] text-[clamp(36px,5vw,64px)] font-medium leading-[1.02] tracking-[-0.04em] text-balance">{title}</h1>
        {children && <div className="mt-6 max-w-[62ch] space-y-4 text-[17.5px] leading-relaxed text-mute text-pretty">{children}</div>}
      </div>
    </section>
  );
}

export function Section({ id, title, children, intro }: { id?: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line py-14 sm:py-20">
      <div data-rv="up" className="wrap grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:gap-16">
        <div>
          <h2 className="text-[clamp(22px,2.2vw,28px)] font-medium leading-tight tracking-[-0.025em] text-balance">{title}</h2>
          {intro && <div className="mt-3 text-[15px] leading-relaxed text-mute">{intro}</div>}
        </div>
        <div className="min-w-0 text-[16px] leading-relaxed text-coal">{children}</div>
      </div>
    </section>
  );
}

export function Rows({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className="border-t border-line">
      {rows.map(([k, v], i) => (
        <div key={i} className="grid gap-1 border-b border-line py-3.5 sm:grid-cols-[minmax(160px,240px)_1fr] sm:gap-6">
          <dt className="font-medium text-ink">{k}</dt>
          <dd className="text-coal">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Cta({ title, text, href = '/app', button = 'Open the workbench' }: { title: string; text: string; href?: string; button?: string }) {
  return (
    <section className="border-t border-line py-16 sm:py-24">
      <div className="wrap flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="max-w-[24ch] text-[clamp(26px,3vw,38px)] font-medium leading-tight tracking-[-0.03em]">{title}</h2>
          <p className="mt-3 max-w-[56ch] text-[16px] leading-relaxed text-mute">{text}</p>
        </div>
        <a href={href} className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-paper transition-colors hover:bg-coal">{button} <Arrow /></a>
      </div>
    </section>
  );
}

export const link = 'text-ink underline decoration-rule underline-offset-4 hover:decoration-ink';

/** A numeric table: first column is a row header, the rest are right-aligned cells. `mark` highlights the
 * cell the text works through ([row, column] among the data cells); the first column stays put when it scrolls. */
export function Table({ caption, head, rows, min = 520, mark, note }: { caption: string; head: string[]; rows: [string, ...string[]][]; min?: number; mark?: [number, number]; note?: string }) {
  return (
    <>
      {/* The visible caption sits outside the scroll area so it wraps to the screen, not to the table's width. */}
      <p aria-hidden="true" className="mb-3 text-[14px] text-mute">{caption}</p>
      <div className="overflow-x-auto" role="region" aria-label={caption} tabIndex={0}>
        <table className="w-full border-collapse text-left text-[15px] tabular-nums" style={{ minWidth: min }}>
          <caption className="sr-only">{caption}</caption>
          <thead><tr className="border-b border-ink">{head.map((h, i) => <th key={h} scope="col" className={`py-2.5 pr-4 font-medium${i ? ' pl-2 text-right' : ' sticky left-0 z-[1] bg-paper'}`}>{h}</th>)}</tr></thead>
          <tbody>{rows.map(([r, ...cells], ri) => (
            <tr key={r} className="border-b border-line transition-colors hover:bg-mist/60"><th scope="row" className="sticky left-0 z-[1] bg-paper py-2.5 pr-4 font-medium text-ink">{r}</th>{cells.map((c, i) => {
              const on = mark && mark[0] === ri && mark[1] === i;
              return <td key={i} className={`py-2.5 pl-2 pr-4 text-right text-coal${on ? ' mark-cell rounded-[4px]' : ''}`}>{c}</td>;
            })}</tr>
          ))}</tbody>
        </table>
      </div>
      {(mark || min > 400) && <p className="mt-2.5 flex flex-wrap gap-x-4 text-[13px] text-mute">{mark && <span className="flex items-center gap-2"><i className="mark-cell inline-block size-3 rounded-[3px]" aria-hidden="true" />{note ?? 'The worked example'}</span>}{min > 400 && <span className="sm:hidden">Swipe the table sideways for more columns.</span>}</p>}
    </>
  );
}

/** "On this page" links for long guides. */
export function Toc({ items }: { items: [string, string][] }) {
  return (
    <nav aria-label="On this page" className="border-t border-line py-6">
      <div className="wrap flex flex-col gap-3 sm:flex-row sm:items-baseline sm:gap-6">
        <p className="shrink-0 font-mono text-[11.5px] uppercase tracking-[0.06em] text-soft">On this page</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[14.5px]">{items.map(([id, label]) => <li key={id}><a href={`#${id}`} className="inline-block py-1.5 text-coal underline decoration-rule underline-offset-4 hover:text-ink hover:decoration-ink">{label}</a></li>)}</ul>
      </div>
    </nav>
  );
}

/** Questions as disclosure rows; the same pairs feed the page's FAQPage structured data. */
export function Faq({ items, children }: { items: [string, string][]; children?: ReactNode }) {
  return (
    <>
      <div className="border-t border-line">{items.map(([q, a]) => <details key={q} className="border-b border-line"><summary className="cursor-pointer py-3.5 font-medium text-ink">{q}</summary><p className="pb-4 text-coal">{a}</p></details>)}</div>
      {children && <p className="mt-6 text-[14px] text-mute">{children}</p>}
    </>
  );
}
