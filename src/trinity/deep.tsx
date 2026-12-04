import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronDown, Quote, Star } from "lucide-react";
import { reducedMotion } from "./kit";

/* Shared deeper-section pieces for prototypes themed with --accent / --card / --line / --soft.
   Shared file: keep the same copy in every prototype project that uses it. */

const ease = [0.16, 1, 0.3, 1] as const;

/** Numbered FAQ cards; the open one fills with the accent. */
export function FaqCards({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-3">
      {items.map((f, i) => {
        const on = open === i;
        return (
          <motion.div key={f.q} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06, duration: 0.6, ease }}
            className={"rounded-2xl border overflow-hidden transition-colors duration-300 " + (on ? "bg-accent text-on-accent border-transparent shadow-[0_24px_50px_-28px_var(--accent)]" : "bg-card border-line hover:border-accent")}>
            <button onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="w-full flex items-center gap-4 p-5 text-left">
              <span className={"font-display text-2xl tabular-nums w-9 shrink-0 " + (on ? "opacity-70" : "text-accent")}>{String(i + 1).padStart(2, "0")}</span>
              <span className="flex-1 font-semibold text-lg">{f.q}</span>
              <motion.span animate={{ rotate: on ? 180 : 0 }}><ChevronDown className="w-5 h-5" /></motion.span>
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden px-5 pb-5 pl-[4.25rem] opacity-90">{f.a}</motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}

/** One large rotating quote with the rest as small cards you can pick. */
export function QuoteWall({ items, stars = true }: { items: { text: string; name: string; role?: string }[]; stars?: boolean }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (reducedMotion() || hold || items.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % items.length), 6500);
    return () => clearInterval(t);
  }, [items.length, hold]);
  const t = items[i];
  return (
    <div className="grid lg:grid-cols-[1.3fr_0.7fr] gap-6 items-stretch" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <div className="relative overflow-hidden rounded-[28px] bg-accent text-on-accent p-8 sm:p-12 min-h-[300px] flex flex-col">
        <Quote className="absolute -right-4 -top-4 w-40 h-40 opacity-15" aria-hidden />
        {stars && <div className="flex gap-1">{[0, 1, 2, 3, 4].map((k) => <Star key={k} className="w-4 h-4 fill-current" />)}</div>}
        <AnimatePresence mode="wait">
          <motion.figure key={i} initial={{ opacity: 0, y: 20, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -20, filter: "blur(6px)" }} transition={{ duration: 0.55 }} className="mt-6 flex-1 flex flex-col">
            <blockquote className="font-display text-2xl sm:text-[34px] leading-[1.2] flex-1">“{t.text}”</blockquote>
            <figcaption className="mt-8 flex items-center gap-3">
              <span className="w-11 h-11 rounded-full bg-black/15 grid place-items-center font-bold">{t.name[0]}</span>
              <span><b className="block">{t.name}</b>{t.role && <span className="text-sm opacity-80">{t.role}</span>}</span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
        {items.length > 1 && (
          <div className="mt-6 h-1 rounded-full bg-black/15 overflow-hidden" aria-hidden>
            <motion.div key={i + String(hold)} className="h-full bg-current opacity-60" initial={{ width: "0%" }} animate={{ width: hold ? "0%" : "100%" }} transition={{ duration: 6.5, ease: "linear" }} />
          </div>
        )}
      </div>
      <ul className="grid gap-3 content-start">
        {items.map((x, k) => (
          <li key={x.name}>
            <button onClick={() => setI(k)} aria-pressed={k === i} className={"w-full text-left rounded-2xl border p-4 transition-all " + (k === i ? "border-accent bg-card shadow-[0_16px_40px_-24px_var(--accent)]" : "border-line bg-card/60 hover:border-accent")}>
              <span className="line-clamp-2 text-sm text-muted">“{x.text}”</span>
              <span className="mt-2 block text-sm font-semibold">{x.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** People as an editorial list: big outlined monogram, name, role; the note slides in on hover. */
export function PeopleList({ people }: { people: { name: string; role: string; note?: string; initials?: string }[] }) {
  return (
    <ul className="border-t border-line">
      {people.map((p, k) => (
        <motion.li key={p.name} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: k * 0.07, duration: 0.7, ease }}
          className="group grid grid-cols-[4.5rem_1fr_auto] sm:grid-cols-[6rem_1fr_1fr_auto] items-center gap-4 py-5 border-b border-line">
          <span className="font-display text-5xl sm:text-6xl leading-none text-transparent [-webkit-text-stroke:1.5px_var(--accent)] group-hover:text-accent transition-colors duration-500">{p.initials || p.name.replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s*/, "").split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
          <span>
            <span className="block font-display text-xl sm:text-2xl group-hover:translate-x-1 transition-transform">{p.name}</span>
            <span className="block text-sm text-accent font-medium">{p.role}</span>
          </span>
          <span className="hidden sm:block text-sm text-muted">{p.note}</span>
          <ArrowUpRight className="w-5 h-5 text-muted group-hover:text-accent group-hover:rotate-45 transition-all" aria-hidden />
        </motion.li>
      ))}
    </ul>
  );
}
