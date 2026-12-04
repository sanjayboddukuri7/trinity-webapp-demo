import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { Check, Menu, X, type LucideIcon } from "lucide-react";
import { MODELS } from "./models";
import { PrototypeBar, PrototypeEnding, Reveal, ScrollProgress, scrollToId, reducedMotion, useTheme } from "./trinity/kit";
import { QuoteWall } from "./trinity/deep";

/* Shared pieces for the four web apps: page frame, app window, charts, modal, storage. */

const KEY = "trinity-webapp-demo:";
export function useStored<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => {
    try { const raw = localStorage.getItem(KEY + key); return raw ? (JSON.parse(raw) as T) : initial; } catch { return initial; }
  });
  const set = (n: T | ((p: T) => T)) => setV((p) => {
    const val = typeof n === "function" ? (n as (p: T) => T)(p) : n;
    try { localStorage.setItem(KEY + key, JSON.stringify(val)); } catch { /* blocked */ }
    return val;
  });
  return [v, set] as const;
}

export function Shell({ slug, children, nav, brand }: { slug: string; children: ReactNode; nav: [string, string][]; brand: ReactNode }) {
  const m = MODELS.find((x) => x.slug === slug)!;
  useTheme(m.theme);
  const i = MODELS.findIndex((x) => x.slug === slug);
  const prev = MODELS[i - 1];
  const next = MODELS[i + 1];
  const [open, setOpen] = useState(false);
  const go = (id: string) => { setOpen(false); scrollToId(id); };
  return (
    <div className="min-h-screen bg-bg text-fg">
      <ScrollProgress />
      <PrototypeBar proto="webapp" modelLabel={m.kind} index={i} total={MODELS.length} prevHref={prev && `#/${prev.slug}`} nextHref={next && `#/${next.slug}`} />
      <header className="sticky top-0 z-40 border-b border-line backdrop-blur-md" style={{ background: `color-mix(in srgb, ${m.theme.bg} 86%, transparent)` }}>
        <div className="wrap h-16 flex items-center justify-between gap-3">
          <a href={`#/${slug}`} className="min-w-0">{brand}</a>
          <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
            {nav.map(([l, id]) => <button key={id} onClick={() => go(id)} className="px-3 h-9 rounded-full hover:bg-soft transition-colors">{l}</button>)}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => go("app")} className="btn-accent h-10 px-4">Try the app</button>
            <button onClick={() => setOpen(!open)} className="lg:hidden w-10 h-10 rounded-full border border-line grid place-items-center" aria-label="Menu" aria-expanded={open}>{open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}</button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="lg:hidden overflow-hidden border-t border-line">
              <div className="wrap py-3 grid grid-cols-2 gap-2">{nav.map(([l, id]) => <button key={id} onClick={() => go(id)} className="h-11 rounded-xl border border-line text-sm font-medium">{l}</button>)}</div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      <main>{children}</main>
      <PrototypeEnding proto="webapp" current={slug} models={MODELS.map((x) => ({ slug: x.slug, name: x.name, kind: x.kind, color: x.color }))} />
    </div>
  );
}

/** Hero: headline, then the live app window, which leans back and straightens as you scroll. */
export function TiltHero({ eyebrow, title, sub, children, accentFrom = 2 }: { eyebrow: string; title: string; sub: string; children: ReactNode; accentFrom?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 20%"] });
  const rm = reducedMotion();
  const rotateX = useTransform(scrollYProgress, [0, 1], [rm ? 0 : 28, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [rm ? 1 : 0.86, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [rm ? 0 : 40, 0]);
  const words = title.split(" ");
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[600px] bg-[radial-gradient(60%_60%_at_50%_0%,var(--soft),transparent_70%)]" aria-hidden />
      <div className="wrap relative pt-14 sm:pt-20 text-center">
        <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex rounded-full border border-line bg-card px-3 py-1.5 text-sm text-muted">{eyebrow}</motion.span>
        <h1 className="mt-6 font-display text-[44px] sm:text-[80px] leading-[0.98] font-bold tracking-tight max-w-4xl mx-auto">
          {words.map((w, i) => (
            <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.08em]">
              <motion.span className={"inline-block " + (i >= accentFrom ? "text-accent" : "")} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}>{w}&nbsp;</motion.span>
            </span>
          ))}
        </h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-5 text-lg text-muted max-w-2xl mx-auto">{sub}</motion.p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={() => scrollToId("app")} className="btn-accent h-12 px-7">Use it live, below</button>
          <button onClick={() => scrollToId("features")} className="btn-line h-12 px-7">See features</button>
        </motion.div>
      </div>
      <div id="app" ref={ref} className="wrap relative mt-14 pb-24 scroll-mt-20" style={{ perspective: 1400 }}>
        <motion.div style={{ rotateX, scale, y, transformOrigin: "50% 0%" }}>{children}</motion.div>
        <p className="mt-4 text-center text-xs text-muted">This is a working prototype. Click around: changes are saved only in your browser.</p>
      </div>
    </section>
  );
}

/** Window chrome with a sidebar of tabs. */
export function AppWindow({ title, tabs, tab, setTab, children, right }: { title: string; tabs: { k: string; t: string; i: LucideIcon; badge?: number }[]; tab: string; setTab: (k: string) => void; children: ReactNode; right?: ReactNode }) {
  return (
    <div className="rounded-[20px] border border-line bg-card shadow-[0_40px_120px_-40px_rgba(0,0,0,0.45)] overflow-hidden text-left">
      <div className="h-11 px-4 flex items-center gap-3 border-b border-line bg-soft">
        <span className="flex gap-1.5" aria-hidden><span className="w-3 h-3 rounded-full bg-[#FF5F57]" /><span className="w-3 h-3 rounded-full bg-[#FEBC2E]" /><span className="w-3 h-3 rounded-full bg-[#28C840]" /></span>
        <span className="flex-1 text-center text-xs text-muted truncate">{title}</span>
        <span className="hidden sm:block">{right}</span>
      </div>
      <div className="flex flex-col md:flex-row min-h-[560px]">
        <nav className="md:w-52 shrink-0 border-b md:border-b-0 md:border-r border-line p-2 flex md:flex-col gap-1 overflow-x-auto" data-lenis-prevent aria-label="App sections">
          {tabs.map((t) => (
            <button key={t.k} onClick={() => setTab(t.k)} aria-pressed={tab === t.k} className={"relative shrink-0 flex items-center gap-2.5 h-10 px-3 rounded-xl text-sm font-medium transition-colors " + (tab === t.k ? "text-accent" : "text-muted hover:text-fg hover:bg-soft")}>
              {tab === t.k && <motion.span layoutId="app-tab" className="absolute inset-0 rounded-xl bg-soft" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
              <t.i className="relative w-4 h-4" /><span className="relative">{t.t}</span>
              {!!t.badge && <span className="relative ml-auto min-w-5 h-5 px-1 rounded-full bg-accent text-on-accent text-[11px] font-bold grid place-items-center">{t.badge}</span>}
            </button>
          ))}
        </nav>
        <div className="flex-1 min-w-0 p-4 sm:p-6 bg-bg">
          <AnimatePresence mode="wait"><motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>{children}</motion.div></AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export function Stat({ label, value, delta, good = true }: { label: string; value: string; delta?: string; good?: boolean }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 font-display text-2xl font-bold tabular-nums">{value}</div>
      {delta && <div className={"text-xs font-semibold mt-0.5 " + (good ? "text-green-600" : "text-red-500")}>{delta}</div>}
    </div>
  );
}

/** Simple line/area chart with hover readout. */
export function LineChart({ data, labels, fmt = (n) => String(n), height = 180, name }: { data: number[]; labels: string[]; fmt?: (n: number) => string; height?: number; name: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 600, H = height, pad = 8;
  const max = Math.max(...data) * 1.1;
  const x = (i: number) => pad + (i * (W - pad * 2)) / (data.length - 1);
  const y = (v: number) => H - pad - (v / max) * (H - pad * 2);
  const path = data.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`${name}: ${labels.map((l, i) => `${l} ${fmt(data[i])}`).join(", ")}`}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.round(((e.clientX - r.left) / r.width) * (data.length - 1))); }}>
        {[0.25, 0.5, 0.75].map((g) => <line key={g} x1={0} x2={W} y1={H * g} y2={H * g} stroke="var(--line)" strokeWidth={1} />)}
        <motion.path d={`${path} L${x(data.length - 1)},${H} L${x(0)},${H} Z`} fill="var(--accent)" opacity={0.1} initial={{ opacity: 0 }} whileInView={{ opacity: 0.12 }} viewport={{ once: true }} />
        <motion.path d={path} fill="none" stroke="var(--accent)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: "easeInOut" }} />
        {hover !== null && <><line x1={x(hover)} x2={x(hover)} y1={0} y2={H} stroke="var(--muted)" strokeDasharray="3 3" /><circle cx={x(hover)} cy={y(data[hover])} r={5} fill="var(--accent)" stroke="var(--card)" strokeWidth={2} /></>}
      </svg>
      <div className="flex justify-between text-[11px] text-muted mt-1">{labels.map((l, i) => <span key={i} className={i % 2 && labels.length > 8 ? "hidden sm:inline" : ""}>{l}</span>)}</div>
      {hover !== null && (
        <div className="absolute top-0 rounded-lg bg-fg text-bg text-xs px-2 py-1 pointer-events-none -translate-x-1/2" style={{ left: `${(x(hover) / W) * 100}%` }}>{labels[hover]}: <b>{fmt(data[hover])}</b></div>
      )}
    </div>
  );
}

export function BarChart({ data, labels, fmt = (n) => String(n), max, name }: { data: number[]; labels: string[]; fmt?: (n: number) => string; max?: number; name: string }) {
  const top = max ?? Math.max(...data) * 1.1;
  return (
    <div className="flex items-end gap-2 h-44" role="img" aria-label={`${name}: ${labels.map((l, i) => `${l} ${fmt(data[i])}`).join(", ")}`}>
      {data.map((v, i) => (
        <div key={i} className="group flex-1 h-full flex flex-col justify-end items-center gap-1">
          <span className="text-[10px] text-muted opacity-0 group-hover:opacity-100 transition-opacity">{fmt(v)}</span>
          <motion.div className="w-full max-w-10 rounded-t-[4px] bg-accent" initial={{ height: 0 }} whileInView={{ height: `${(v / top) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }} />
          <span className="text-[11px] text-muted">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label={title} data-lenis-prevent>
          <motion.div className="absolute inset-0 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[24px] bg-card border border-line p-6">
            <div className="flex items-center justify-between"><div className="font-display text-2xl font-bold">{title}</div><button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-full hover:bg-soft grid place-items-center"><X className="w-5 h-5" /></button></div>
            <div className="mt-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function useToast() {
  const [msg, setMsg] = useState("");
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(""), 2400); return () => clearTimeout(t); }, [msg]);
  const node = (
    <AnimatePresence>
      {msg && <motion.div role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] rounded-full bg-fg text-bg px-5 py-3 text-sm font-semibold shadow-xl flex items-center gap-2"><Check className="w-4 h-4" /> {msg}</motion.div>}
    </AnimatePresence>
  );
  return [node, setMsg] as const;
}

/** Feature rows that alternate sides as you scroll. */
export function Features({ items }: { items: { t: string; d: string; i: LucideIcon }[] }) {
  return (
    <section id="features" className="py-24 border-t border-line scroll-mt-20">
      <div className="wrap">
        <Reveal><span className="eyebrow">What it does</span><h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold">Built around how your team works</h2></Reveal>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((x, i) => (
            <Reveal key={x.t} delay={(i % 3) * 0.08} kind={i % 3 === 0 ? "left" : i % 3 === 2 ? "right" : "up"}>
              <div className="h-full rounded-[24px] border border-line bg-card p-6 hover:-translate-y-1 transition-transform">
                <span className="w-11 h-11 rounded-2xl bg-accent text-on-accent grid place-items-center"><x.i className="w-5 h-5" /></span>
                <div className="mt-4 font-display text-xl font-bold">{x.t}</div>
                <p className="mt-1 text-muted">{x.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** "How it fits": a line draws across the steps as you scroll. */
export function Flow({ steps }: { steps: [string, string][] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 50%"] });
  const w = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  return (
    <section id="flow" className="py-24 bg-soft scroll-mt-20">
      <div className="wrap">
        <Reveal><span className="eyebrow">How it fits</span><h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold">From day one to every day</h2></Reveal>
        <div ref={ref} className="relative mt-14">
          <div className="hidden md:block absolute left-0 right-0 top-6 h-0.5 bg-line" aria-hidden />
          <motion.div style={{ width: w }} className="hidden md:block absolute left-0 top-6 h-0.5 bg-accent" aria-hidden />
          <ol className="grid md:grid-cols-4 gap-8">
            {steps.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.12} className="relative">
                <span className="relative z-10 w-12 h-12 rounded-full bg-accent text-on-accent grid place-items-center font-bold text-lg">{i + 1}</span>
                <div className="mt-4 font-display text-xl font-bold">{t}</div>
                <p className="mt-1 text-muted">{d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export { Reveal };

/** Client quotes: a heading plus the rotating quote wall. */
export function Voices({ eyebrow = "Kind words", title, items }: { eyebrow?: string; title: string; items: { text: string; name: string; role?: string }[] }) {
  return (
    <section className="py-24">
      <div className="wrap">
        <Reveal className="max-w-2xl mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-accent">{eyebrow}</span>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold leading-tight">{title}</h2>
        </Reveal>
        <QuoteWall items={items} />
      </div>
    </section>
  );
}
