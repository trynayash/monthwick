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
          {i > 0 && <span aria-hidden="true" className="text-rule">/</span>}
          {href ? <a href={href} className="hover:text-ink">{label}</a> : <span aria-current="page" className="text-ink">{label}</span>}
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

/** A numeric table: first column is a row header, the rest are right-aligned cells. */
export function Table({ caption, head, rows, min = 520 }: { caption: string; head: string[]; rows: [string, ...string[]][]; min?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-[15px] tabular-nums" style={{ minWidth: min }}>
        <caption className="mb-3 text-left text-[14px] text-mute">{caption}</caption>
        <thead><tr className="border-b border-ink">{head.map((h, i) => <th key={h} scope="col" className={`py-2.5 pr-4 font-medium${i ? ' text-right' : ''}`}>{h}</th>)}</tr></thead>
        <tbody>{rows.map(([r, ...cells]) => (
          <tr key={r} className="border-b border-line"><th scope="row" className="py-2.5 pr-4 font-medium text-ink">{r}</th>{cells.map((c, i) => <td key={i} className="py-2.5 pr-4 text-right text-coal">{c}</td>)}</tr>
        ))}</tbody>
      </table>
    </div>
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
