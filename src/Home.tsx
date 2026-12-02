import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Cloud, Globe2, KeyRound, LayoutDashboard, Navigation, Plug, Receipt, ShieldCheck, Smartphone, Workflow, Zap, GraduationCap, type LucideIcon } from "lucide-react";
import { MODELS } from "./models";
import { PrototypeBar, PrototypeEnding, Reveal, ScrollProgress, SplitWords, reducedMotion, startProjectUrl, useTheme } from "./trinity/kit";

const DARK = { bg: "#120E0A", text: "#FFFFFF", muted: "#A69C8C", accent: "#E8A33D", accentText: "#1B1407", card: "#1C1712", line: "#2E281F", soft: "#241D16", display: '"Playfair Display", Georgia, serif', dark: true };

const INCLUDES = [
  { icon: Workflow, t: "Built for your process", d: "Your forms, steps, approvals and reports, not a one-size-fits-all tool." },
  { icon: KeyRound, t: "Logins & roles", d: "Owner, manager, staff and customer logins, each seeing only what they should." },
  { icon: LayoutDashboard, t: "Dashboards & reports", d: "Live numbers, charts and Excel/PDF exports for the things you track." },
  { icon: Plug, t: "Connects to your tools", d: "WhatsApp, SMS, email, payments, Tally, Google Sheets and more." },
  { icon: Smartphone, t: "Web + phone", d: "Works in any browser, and as an installable app for staff in the field." },
  { icon: Cloud, t: "Secure & backed up", d: "Hosted in India, daily backups, and an audit log of who changed what." },
];
const ICON: Record<string, LucideIcon> = { billing: Receipt, crm: Zap, school: GraduationCap, fleet: Navigation };

/** "#/" — what a custom web app is, then the four models. */
export default function Home() {
  useTheme(DARK);
  return (
    <div className="min-h-screen bg-bg text-fg">
      <ScrollProgress />
      <PrototypeBar proto="webapp" />
      <Hero />
      <section className="py-24">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">Four models</span>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-bold">Each one looks and works differently</h2>
            <p className="mt-3 text-muted max-w-2xl">Open any model. Each has a product page and a live app inside it that you can use.</p>
          </Reveal>
          <div className="mt-12 space-y-6">
            {MODELS.map((m, i) => <ModelRow key={m.slug} i={i} />)}
          </div>
        </div>
      </section>
      <section className="py-24 border-t border-line">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow">What every custom web app includes</span>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-bold">Stop running the business on Excel</h2>
          </Reveal>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {INCLUDES.map((x, i) => (
              <Reveal key={x.t} delay={(i % 3) * 0.08} kind="blur">
                <div className="h-full rounded-3xl border border-line bg-card p-6 hover:border-accent/60 transition-colors">
                  <span className="w-11 h-11 rounded-2xl grid place-items-center bg-gradient-to-br from-[#e8a33d] to-[#b8741a] text-[#1b1407]"><x.icon className="w-5 h-5" /></span>
                  <div className="mt-4 font-semibold text-lg">{x.t}</div>
                  <p className="mt-1 text-muted text-sm">{x.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <PrototypeEnding proto="webapp" models={[]} />
    </div>
  );
}

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reducedMotion() ? 0 : 160]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  return (
    <section ref={ref} className="relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_70%_10%,rgba(232,163,61,0.22),transparent_70%)]" aria-hidden />
      <div className="wrap relative grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center pt-16 sm:pt-24 pb-24">
        <motion.div style={{ opacity: fade }}>
          <span className="eyebrow inline-flex items-center gap-2"><Globe2 className="w-4 h-4" /> Custom Web App (Prototype) by Trinity Tech</span>
          <h1 className="mt-5 font-serif text-[44px] sm:text-[72px] leading-[1.02] font-bold"><SplitWords text="Software made for the way you work." accentFrom={3} /></h1>
          <p className="mt-6 text-lg text-muted max-w-xl">A custom web app replaces spreadsheets, registers and WhatsApp groups with one system your whole team uses. Try four working apps below: click, drag and type, it all works.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`#/${MODELS[0].slug}`} className="btn-gold h-12 px-6">Open the first model <ArrowRight className="w-4 h-4" /></a>
            <a href={startProjectUrl("Other / Custom Website")} target="_blank" rel="noreferrer" className="btn-line h-12 px-6">Start a custom project</a>
          </div>
          <div className="mt-8 flex items-center gap-2 text-sm text-muted"><ShieldCheck className="w-4 h-4 text-gold" /> Sample companies. Changes are saved only in your browser.</div>
        </motion.div>
        <motion.div style={{ y }} className="relative h-[420px] sm:h-[520px]">
          {MODELS.map((m, i) => (
            <motion.a key={m.slug} href={`#/${m.slug}`}
              initial={{ opacity: 0, y: 60, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: [-8, -3, 3, 8][i] }} transition={{ delay: 0.3 + i * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -14, rotate: 0, zIndex: 10 }}
              className="absolute w-[50%] sm:w-[44%] aspect-[3/4] rounded-[28px] overflow-hidden border border-white/10 shadow-2xl"
              style={{ left: `${[0, 18, 36, 54][i]}%`, top: `${[10, 0, 8, 18][i]}%`, zIndex: i }}>
              <AppTile slug={m.slug} color={m.color} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute left-4 right-4 bottom-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: m.color }}>{m.kind}</div>
                <div className="text-white font-bold text-lg leading-tight">{m.name}</div>
              </div>
            </motion.a>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function ModelRow({ i }: { i: number }) {
  const m = MODELS[i];
  const ref = useRef<HTMLAnchorElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const flip = i % 2 === 1;
  return (
    <Reveal kind={flip ? "right" : "left"}>
      <a ref={ref} href={`#/${m.slug}`} className="group grid md:grid-cols-2 rounded-[32px] overflow-hidden border border-line bg-card hover:border-[#e8a33d]/60 transition-colors">
        <div className={"relative h-64 md:h-80 overflow-hidden " + (flip ? "md:order-2" : "")}>
          <motion.div style={{ y: reducedMotion() ? 0 : imgY }} className="absolute inset-0 h-[125%] -top-[12%] group-hover:scale-105 transition-transform duration-700"><AppTile slug={m.slug} color={m.color} big /></motion.div>
          <span className="absolute top-4 left-4 rounded-full bg-black/60 backdrop-blur px-3 py-1 text-xs font-semibold text-white">Model {i + 1}</span>
        </div>
        <div className="p-7 sm:p-10 flex flex-col justify-center">
          <div className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: m.color === "#FACC15" ? m.color : "#f6c66b" }}>{m.kind}</div>
          <div className="mt-2 text-3xl font-bold" style={{ fontFamily: m.theme.display }}>{m.name}</div>
          <p className="mt-3 text-muted"><b className="text-fg font-semibold">Try:</b> {m.special}.</p>
          <p className="mt-2 text-sm text-muted"><b className="text-fg font-semibold">Good for:</b> {m.usedBy}.</p>
          <span className="mt-6 inline-flex items-center gap-2 font-semibold text-gold">Open this model <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span>
        </div>
      </a>
    </Reveal>
  );
}

/** A drawn mini app screen instead of a photo. */
function AppTile({ slug, color, big }: { slug: string; color: string; big?: boolean }) {
  const Icon = ICON[slug];
  return (
    <div className="w-full h-full p-5 flex flex-col gap-3" style={{ background: `linear-gradient(145deg, ${color}, #120E0A 85%)` }}>
      <div className="flex items-center gap-2"><span className="w-8 h-8 rounded-lg bg-white/20 grid place-items-center"><Icon className="w-4 h-4 text-white" /></span><span className="h-2 w-20 rounded-full bg-white/40" /></div>
      <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <div key={i} className="h-10 rounded-lg bg-white/15" />)}</div>
      <div className={"flex-1 rounded-xl bg-white/10 flex items-end gap-1.5 p-3 " + (big ? "min-h-32" : "")}>{[40, 65, 50, 80, 60, 95, 75].map((h, i) => <div key={i} className="flex-1 rounded-t bg-white/50" style={{ height: `${h}%` }} />)}</div>
    </div>
  );
}
