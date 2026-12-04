import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform, animate, type MotionValue } from "motion/react";
import Lenis from "lenis";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Briefcase, CalendarCheck, Camera, ClipboardList, GraduationCap, LayoutDashboard, LayoutGrid,
  ListChecks, MessageCircle, PartyPopper, PenLine, Rocket, ShoppingCart, Store, UserRound, UtensilsCrossed, Building2, type LucideIcon,
} from "lucide-react";
import { PROTOTYPES, protoByKey, type ProtoKey } from "./prototypes";

/* ==========================================================================
   Trinity Tech prototype kit — shared by every prototype project.
   Smooth scrolling, scroll animations, the prototype bar and the
   "more models" / "other prototypes" endings.
   ========================================================================== */

export const TRINITY_URL = "https://trinity-tech.vercel.app";
export const startProjectUrl = (category: string) => `${TRINITY_URL}/project?category=${encodeURIComponent(category)}`;
export const trinityWhatsapp = (text: string) => `https://wa.me/917075452718?text=${encodeURIComponent(text)}`;

export const PROTO_ICONS: Record<ProtoKey, LucideIcon> = {
  business: Building2, ecommerce: ShoppingCart, booking: CalendarCheck, webapp: LayoutDashboard, restaurant: UtensilsCrossed,
  shop: Store, educational: GraduationCap, agency: Briefcase, portfolio: UserRound, blog: PenLine, landing: Rocket,
  invitation: PartyPopper, gallery: Camera, quiz: ListChecks, survey: ClipboardList,
};

/* ---------- routing: "#/dental" -> ["dental"] ---------- */
const parse = () => window.location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
export function useRoute(): string[] {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => {
      setRoute(parse());
      lenisRef?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

/** A visit to the bare address opens one of the models at random; the intro page lives at #/all. */
export function landOnModel(slugs: string[]) {
  if (typeof window === "undefined" || !slugs.length) return;
  const h = window.location.hash.replace(/^#\/?/, "");
  if (h) return;
  const pick = slugs[Math.floor(Math.random() * slugs.length)];
  window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#/${pick}`);
}

/* ---------- smooth scrolling ---------- */
let lenisRef: Lenis | null = null;
export const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useSmoothScroll() {
  useEffect(() => {
    if (reducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    const l = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), prevent: (n) => !!n.closest?.("[data-lenis-prevent], dialog, [role=dialog]") });
    lenisRef = l;
    let id = 0;
    const raf = (t: number) => {
      l.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      l.destroy();
      lenisRef = null;
    };
  }, []);
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisRef) lenisRef.scrollTo(el, { offset: -72, duration: 1.2 });
  else el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
}

/* ---------- theme (CSS variables per model) ---------- */
export type Theme = { bg: string; text: string; muted: string; accent: string; accentText: string; card: string; line: string; soft: string; display: string; dark?: boolean };
export function useTheme(t: Theme | null) {
  useLayoutEffect(() => {
    if (!t) return;
    const vars: Record<string, string> = { bg: t.bg, text: t.text, muted: t.muted, accent: t.accent, "accent-text": t.accentText, card: t.card, line: t.line, soft: t.soft, display: t.display };
    const root = document.documentElement.style;
    Object.entries(vars).forEach(([k, v]) => root.setProperty(`--${k}`, v));
    document.documentElement.style.colorScheme = t.dark ? "dark" : "light";
    return () => {
      Object.keys(vars).forEach((k) => root.removeProperty(`--${k}`));
      document.documentElement.style.colorScheme = "";
    };
  }, [t]);
}

/* ---------- scroll animations ---------- */
type RevealKind = "up" | "left" | "right" | "scale" | "blur" | "clip";
const FROM: Record<RevealKind, Record<string, number | string>> = {
  up: { opacity: 0, y: 40 },
  left: { opacity: 0, x: -60 },
  right: { opacity: 0, x: 60 },
  scale: { opacity: 0, scale: 0.88 },
  blur: { opacity: 0, filter: "blur(12px)", y: 20 },
  clip: { opacity: 1, clipPath: "inset(0 0 100% 0)" },
};
const TO: Record<RevealKind, Record<string, number | string>> = {
  up: { opacity: 1, y: 0 },
  left: { opacity: 1, x: 0 },
  right: { opacity: 1, x: 0 },
  scale: { opacity: 1, scale: 1 },
  blur: { opacity: 1, filter: "blur(0px)", y: 0 },
  clip: { opacity: 1, clipPath: "inset(0 0 0% 0)" },
};
export function Reveal({ children, kind = "up", delay = 0, className = "", style, as = "div" }: { children: ReactNode; kind?: RevealKind; delay?: number; className?: string; style?: CSSProperties; as?: "div" | "li" | "section" | "span" }) {
  const C = motion[as] as typeof motion.div;
  if (kind === "clip") {
    // A fully clipped element has no visible area, so the in-view check runs on an unclipped wrapper.
    return (
      <C className={className} style={style} initial="hide" whileInView="show" viewport={{ once: true, margin: "-60px" }}>
        <motion.div variants={{ hide: FROM.clip, show: { ...TO.clip, transition: { duration: 1, delay, ease: [0.22, 1, 0.36, 1] } } }}>{children}</motion.div>
      </C>
    );
  }
  return (
    <C className={className} style={style} initial={FROM[kind]} whileInView={TO[kind]} viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </C>
  );
}

/** Words of a headline rise in one after another. */
export function SplitWords({ text, className = "", delay = 0, accentFrom = -1 }: { text: string; className?: string; delay?: number; accentFrom?: number }) {
  const words = text.split(" ");
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.08em]" aria-hidden>
          <motion.span className={"inline-block" + (accentFrom >= 0 && i >= accentFrom ? " text-accent" : "")} initial={{ y: "110%" }} animate={{ y: 0 }}
            transition={{ duration: 0.9, delay: delay + i * 0.07, ease: [0.22, 1, 0.36, 1] }}>
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** An image that drifts slower than the page (depth). */
export function Parallax({ children, speed = 0.15, className = "" }: { children: ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`${-speed * 100}%`, `${speed * 100}%`]);
  return (
    <div ref={ref} className={"overflow-hidden " + className}>
      <motion.div style={{ y: reducedMotion() ? 0 : y }} className="h-[120%] -mt-[10%]">{children}</motion.div>
    </div>
  );
}

/** A number that counts up when it scrolls into view. */
export function CountUp({ to, prefix = "", suffix = "", decimals = 0 }: { to: number; prefix?: string; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const mv = useMotionValue(0);
  const [v, setV] = useState(reducedMotion() ? to : 0);
  useEffect(() => {
    if (!inView || reducedMotion()) return;
    const c = animate(mv, to, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (x) => setV(x) });
    return () => c.stop();
  }, [inView, to, mv]);
  return <span ref={ref}>{prefix}{v.toLocaleString("en-IN", { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}{suffix}</span>;
}

/** A thin bar at the top that fills as you read. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });
  return <motion.div className="fixed top-0 left-0 right-0 h-[3px] bg-accent origin-left z-[60]" style={{ scaleX: x }} aria-hidden />;
}

/** Horizontal track that slides sideways while the section is pinned. */
export function useHorizontal(): [RefObject<HTMLDivElement | null>, MotionValue<string>] {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-62%"]);
  return [ref, x];
}

/* ---------- prototype chrome ---------- */

export function PrototypeBar({ proto, modelLabel, index, total, prevHref, nextHref }: { proto: ProtoKey; modelLabel?: string; index?: number; total?: number; prevHref?: string; nextHref?: string }) {
  const p = protoByKey(proto);
  return (
    <div role="note" className="relative z-50 bg-gradient-to-r from-[#b8741a] via-[#e8a33d] to-[#f6d28a] text-[#1b1407] text-[12.5px]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <a href="#/all" className="inline-flex items-center gap-1.5 font-semibold hover:underline underline-offset-2">
          <LayoutGrid className="w-3.5 h-3.5" /> All {p.name.toLowerCase()} models
        </a>
        <span className="flex items-center gap-2">
          <span className="rounded-full bg-[#1b1407] text-[#f6c66b] px-2 py-0.5 text-[10.5px] font-bold tracking-[0.14em]">PROTOTYPE</span>
          {modelLabel ? <span>Model {index! + 1} of {total}: <b>{modelLabel}</b></span> : <span>{p.name} (Prototype) by Trinity Tech</span>}
        </span>
        <span className="flex items-center gap-3 font-semibold">
          {prevHref && <a href={prevHref} className="inline-flex items-center gap-1 hover:underline underline-offset-2"><ArrowLeft className="w-3.5 h-3.5" /> Prev</a>}
          {nextHref && <a href={nextHref} className="inline-flex items-center gap-1 hover:underline underline-offset-2">Next <ArrowRight className="w-3.5 h-3.5" /></a>}
          <a href={TRINITY_URL} target="_blank" rel="noreferrer" className="hidden sm:inline-flex items-center gap-1 hover:underline underline-offset-2">Trinity Tech <ArrowUpRight className="w-3.5 h-3.5" /></a>
        </span>
      </div>
    </div>
  );
}

/** End of every model: the other models of this prototype, then every other prototype. */
export function PrototypeEnding({ proto, models, current }: { proto: ProtoKey; models: { slug: string; name: string; kind: string; image?: string; color?: string }[]; current?: string }) {
  const p = protoByKey(proto);
  const others = PROTOTYPES.filter((x) => x.key !== proto);
  const rest = models.filter((m) => m.slug !== current);
  return (
    <section className="tt-ending relative bg-[#120E0A] text-white overflow-hidden" aria-label="Explore more prototypes">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(60%_50%_at_80%_0%,rgba(232,163,61,0.18),transparent_70%)]" />
      <div className="relative max-w-6xl mx-auto px-5 sm:px-8 py-20">
        {rest.length > 0 && (
          <>
            <Reveal>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f6c66b]">{current ? "More " : ""}{p.name} models</span>
              <h2 className="mt-3 font-serif text-3xl sm:text-[44px] leading-tight font-bold">{current ? "See another style" : "Pick a model to explore"}</h2>
            </Reveal>
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {rest.map((m, i) => (
                <Reveal key={m.slug} delay={i * 0.06} kind="up">
                  <a href={`#/${m.slug}`} className="group block rounded-3xl overflow-hidden border border-white/10 bg-white/[0.04] hover:bg-white/[0.07] transition-colors">
                    {m.image && <div className="h-36 overflow-hidden"><img src={m.image} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" /></div>}
                    <div className="p-5">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: m.color || "#f6c66b" }}>{m.kind}</div>
                      <div className="mt-1 text-xl font-bold">{m.name}</div>
                      <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#f6c66b]">Open <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span>
                    </div>
                  </a>
                </Reveal>
              ))}
            </div>
          </>
        )}

        <Reveal className={rest.length ? "mt-20" : ""}>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f6c66b]">Other prototypes by Trinity Tech</span>
          <h2 className="mt-3 font-serif text-3xl sm:text-[44px] leading-tight font-bold">Every kind of website, ready to try</h2>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {others.map((o, i) => {
            const Icon = PROTO_ICONS[o.key];
            return (
              <Reveal key={o.key} delay={(i % 5) * 0.04} kind="scale">
                <a href={o.url} className="group h-full flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-4 hover:border-[#e8a33d]/60 hover:bg-white/[0.06] transition-colors">
                  <span className="w-10 h-10 rounded-xl grid place-items-center bg-gradient-to-br from-[#e8a33d] to-[#b8741a] text-[#1b1407]"><Icon className="w-5 h-5" /></span>
                  <span className="mt-3 font-semibold leading-tight">{o.name} <span className="text-[#f6c66b] font-normal text-xs">(Prototype)</span></span>
                  <span className="mt-1 text-xs text-white/55 flex-1">{o.blurb}</span>
                </a>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-16">
          <div className="rounded-[32px] border border-white/10 bg-gradient-to-br from-[#26211A] to-[#120E0A] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <img src="/mark.png" alt="" className="w-12 h-10 object-contain" />
              <h3 className="mt-3 font-serif text-2xl sm:text-3xl font-bold">Like this? Get your own {p.name.toLowerCase()} website.</h3>
              <p className="mt-2 text-white/60">Trinity Tech builds it with your name, photos and content.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={startProjectUrl(p.category)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-gradient-to-r from-[#e8a33d] to-[#f6d28a] text-[#1b1407] font-semibold">Start a project <ArrowRight className="w-4 h-4" /></a>
              <a href={trinityWhatsapp(`Hi Trinity Tech, I saw the ${p.name} prototype and want a website like it.`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-[#25D366] text-[#062b14] font-semibold"><MessageCircle className="w-4 h-4" /> WhatsApp</a>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">
          <p><b className="text-white/80">{p.name} (Prototype)</b> by Trinity Tech. Businesses, people, prices and reviews are made up.</p>
          <a href={TRINITY_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2">
            <img src="/mark.png" alt="" className="w-6 h-5 object-contain" />
            <span className="tracking-[0.14em] text-white">TRINITY TECH</span> · Build. Innovate. Transform.
          </a>
        </div>
      </div>
    </section>
  );
}
