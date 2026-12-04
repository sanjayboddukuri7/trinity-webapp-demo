import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, BarChart3, Bot, CalendarClock, CheckSquare, Columns3, Filter, MessageCircle, Phone, Plus, Smartphone, Table2, Users, Zap } from "lucide-react";
import { inr, lakh } from "../models";
import { AppWindow, Features, Flow, Modal, Shell, TiltHero, useStored, useToast, Voices } from "../site";

const STAGES = ["New", "Contacted", "Site visit", "Negotiation", "Won"] as const;
type Stage = (typeof STAGES)[number];
type Lead = { id: string; name: string; need: string; value: number; source: string; stage: Stage; notes: string[]; hot?: boolean };
const SEED: Lead[] = [
  { id: "L1", name: "Rohit Sharma", need: "2 BHK, Kokapet", value: 9500000, source: "Website", stage: "New", notes: ["Filled the enquiry form"], hot: true },
  { id: "L2", name: "Aisha Begum", need: "3 BHK, Narsingi", value: 14200000, source: "Instagram", stage: "New", notes: [] },
  { id: "L3", name: "Venkat Rao", need: "Villa plot, Shankarpally", value: 6800000, source: "Referral", stage: "Contacted", notes: ["Prefers east-facing"] },
  { id: "L4", name: "Sneha Patil", need: "2 BHK, Tellapur", value: 7900000, source: "99acres", stage: "Contacted", notes: [] },
  { id: "L5", name: "Karthik Iyer", need: "3 BHK, Kokapet", value: 16500000, source: "Website", stage: "Site visit", notes: ["Visit on Saturday 11 am"], hot: true },
  { id: "L6", name: "Meera Joshi", need: "4 BHK villa", value: 32000000, source: "Walk-in", stage: "Negotiation", notes: ["Asked for 3% discount"], hot: true },
  { id: "L7", name: "Imran Khan", need: "2 BHK, Narsingi", value: 8800000, source: "Google Ads", stage: "Won", notes: ["Token paid"] },
];
const SOURCES = ["Website", "Instagram", "Google Ads", "Referral", "Walk-in", "99acres"];

export default function Crm() {
  return (
    <Shell slug="crm"
      brand={<span className="flex items-center gap-2"><span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#A855F7] to-[#6366F1] grid place-items-center"><Zap className="w-4 h-4 text-white" /></span><span className="font-display text-xl font-bold">PipeFlow</span></span>}
      nav={[["Live app", "app"], ["Features", "features"], ["How it fits", "flow"]]}>
      <TiltHero eyebrow="Custom CRM for sales teams" title="Never lose a lead in WhatsApp again." sub="Every enquiry from your website, ads and walk-ins lands in one pipeline. Drag deals forward, set follow-ups, and see what will close this month." accentFrom={4}>
        <App />
      </TiltHero>
      <Features items={[
        { t: "Leads from everywhere", d: "Website forms, Meta and Google ads, 99acres, IndiaMART: all captured automatically.", i: Filter },
        { t: "Drag-and-drop pipeline", d: "Stages that match your sales process, with the value of each stage.", i: Columns3 },
        { t: "Follow-up reminders", d: "Nobody forgets a callback. Overdue tasks go to the manager.", i: CalendarClock },
        { t: "WhatsApp & calls", d: "Call or WhatsApp from the lead, and every touch is logged.", i: MessageCircle },
        { t: "Auto-assign", d: "Leads shared between your team by area, project or turn.", i: Bot },
        { t: "Sales app for the field", d: "Reps update deals from site visits on their phones.", i: Smartphone },
      ]} />
      <Flow steps={[["Map your stages", "We sit with your sales head and mirror how you really sell."], ["Connect lead sources", "Forms, ads and portals flow in from day one."], ["Train the team", "A one-hour session and a short video for new joiners."], ["Track and improve", "Weekly reports show where deals get stuck."]]} />
      <Voices eyebrow="Clients say" title="Every lead, followed up." items={[{"text": "We closed 30% more site visits because no enquiry slips through WhatsApp any more.", "name": "Skyline Homes", "role": "Sales director · sample review"}, {"text": "I see every deal and every follow-up on one screen. Monday meetings take ten minutes.", "name": "Vertex Realty", "role": "Founder · sample review"}, {"text": "New joiners learn it in an hour. That alone was worth it.", "name": "Greenleaf Interiors", "role": "Operations · sample review"}]} />
    </Shell>
  );
}

function App() {
  const [tab, setTab] = useState("pipe");
  const [leads, setLeads] = useStored<Lead[]>("crm:leads", SEED);
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [toast, say] = useToast();
  const [tasks, setTasks] = useStored<{ t: string; done: boolean }[]>("crm:tasks", [
    { t: "Call Rohit Sharma about 2 BHK pricing", done: false },
    { t: "Send brochure to Aisha Begum on WhatsApp", done: false },
    { t: "Confirm Karthik's site visit, Saturday 11 am", done: true },
    { t: "Share revised quote with Meera Joshi", done: false },
  ]);
  const move = (id: string, stage: Stage) => {
    setLeads(leads.map((l) => (l.id === id ? { ...l, stage, notes: [...l.notes, `Moved to ${stage}`] } : l)));
    if (stage === "Won") say("Deal won! 🎉");
  };
  const lead = leads.find((l) => l.id === open);
  return (
    <>
      <AppWindow title="pipeflow.app · Skyline Homes sales" tab={tab} setTab={setTab}
        right={<button onClick={() => setAdding(true)} className="btn-accent h-7 px-3 text-xs"><Plus className="w-3.5 h-3.5" /> Lead</button>}
        tabs={[{ k: "pipe", t: "Pipeline", i: Columns3 }, { k: "list", t: "All leads", i: Table2 }, { k: "tasks", t: "Follow-ups", i: CheckSquare, badge: tasks.filter((t) => !t.done).length }, { k: "insights", t: "Insights", i: BarChart3 }]}>
        {tab === "pipe" && <Pipeline leads={leads} move={move} open={setOpen} onAdd={() => setAdding(true)} />}
        {tab === "list" && <List leads={leads} open={setOpen} />}
        {tab === "tasks" && (
          <ul className="space-y-2">
            {tasks.map((t, i) => (
              <motion.li layout key={t.t} className="rounded-2xl border border-line bg-card p-4 flex items-center gap-3">
                <input type="checkbox" checked={t.done} onChange={() => setTasks(tasks.map((x, k) => (k === i ? { ...x, done: !x.done } : x)))} className="w-5 h-5 accent-[var(--accent)]" aria-label={t.t} />
                <span className={"flex-1 " + (t.done ? "line-through text-muted" : "")}>{t.t}</span>
                <span className="text-xs text-muted">Today</span>
              </motion.li>
            ))}
          </ul>
        )}
        {tab === "insights" && <Insights leads={leads} />}
      </AppWindow>
      <Modal open={!!lead} onClose={() => setOpen(null)} title={lead?.name || ""}>
        {lead && <LeadDetail lead={lead} move={move} addNote={(n) => setLeads(leads.map((l) => (l.id === lead.id ? { ...l, notes: [...l.notes, n] } : l)))} />}
      </Modal>
      <AddLead open={adding} onClose={() => setAdding(false)} onAdd={(l) => { setLeads([l, ...leads]); setAdding(false); setTab("pipe"); say(`${l.name} added to New`); }} />
      {toast}
    </>
  );
}

function Pipeline({ leads, move, open, onAdd }: { leads: Lead[]; move: (id: string, s: Stage) => void; open: (id: string) => void; onAdd: () => void }) {
  const [over, setOver] = useState<Stage | null>(null);
  return (
    <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1" data-lenis-prevent>
      {STAGES.map((s) => {
        const col = leads.filter((l) => l.stage === s);
        return (
          <div key={s} onDragOver={(e) => { e.preventDefault(); setOver(s); }} onDragLeave={() => setOver(null)}
            onDrop={(e) => { e.preventDefault(); move(e.dataTransfer.getData("text/plain"), s); setOver(null); }}
            className={"w-56 shrink-0 rounded-2xl p-2 transition-colors " + (over === s ? "bg-accent/20 ring-2 ring-accent" : "bg-soft")}>
            <div className="px-2 py-1.5 flex items-center justify-between">
              <span className="text-sm font-semibold">{s} <span className="text-muted">{col.length}</span></span>
              <motion.span key={col.length} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="text-xs text-accent font-semibold">{lakh(col.reduce((t, l) => t + l.value, 0))}</motion.span>
            </div>
            <div className="space-y-2 min-h-20">
              <AnimatePresence>
                {col.map((l) => (
                  <motion.div key={l.id} layout layoutId={l.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                    <div draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", l.id)} onClick={() => open(l.id)} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && open(l.id)}
                      className="rounded-xl bg-card border border-line p-3 cursor-grab active:cursor-grabbing hover:border-accent transition-colors">
                      <div className="flex items-start justify-between gap-2"><span className="font-semibold text-sm leading-tight">{l.name}</span>{l.hot && <span className="text-[10px] rounded-full bg-accent/20 text-accent px-1.5 py-0.5 font-bold">HOT</span>}</div>
                      <div className="text-xs text-muted mt-0.5">{l.need}</div>
                      <div className="mt-2 flex items-center justify-between text-xs"><b>{lakh(l.value)}</b><span className="text-muted">{l.source}</span></div>
                      {s !== "Won" && <button onClick={(e) => { e.stopPropagation(); move(l.id, STAGES[STAGES.indexOf(s) + 1]); }} className="mt-2 w-full h-7 rounded-lg border border-line text-[11px] font-semibold inline-flex items-center justify-center gap-1 hover:bg-soft">Move to {STAGES[STAGES.indexOf(s) + 1]} <ArrowRight className="w-3 h-3" /></button>}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {s === "New" && <button onClick={onAdd} className="w-full h-9 rounded-xl border border-dashed border-line text-xs text-muted hover:text-fg">+ Add lead</button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function List({ leads, open }: { leads: Lead[]; open: (id: string) => void }) {
  return (
    <div className="rounded-2xl border border-line bg-card overflow-x-auto" data-lenis-prevent>
      <table className="w-full min-w-[520px] text-sm">
        <thead><tr className="text-left text-xs text-muted"><th className="p-3">Name</th><th className="p-3">Looking for</th><th className="p-3">Source</th><th className="p-3">Stage</th><th className="p-3 text-right">Value</th></tr></thead>
        <tbody>{leads.map((l) => <tr key={l.id} onClick={() => open(l.id)} className="border-t border-line cursor-pointer hover:bg-soft"><td className="p-3 font-semibold">{l.name}</td><td className="p-3 text-muted">{l.need}</td><td className="p-3">{l.source}</td><td className="p-3"><span className="rounded-full bg-soft px-2 py-0.5 text-xs">{l.stage}</span></td><td className="p-3 text-right tabular-nums">{lakh(l.value)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

function Insights({ leads }: { leads: Lead[] }) {
  const counts = STAGES.map((s) => leads.filter((l) => STAGES.indexOf(l.stage) >= STAGES.indexOf(s)).length);
  const won = leads.filter((l) => l.stage === "Won");
  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="rounded-2xl border border-line bg-card p-4">
        <div className="font-semibold mb-4">Funnel: how far leads get</div>
        <div className="space-y-2">
          {STAGES.map((s, i) => (
            <div key={s} className="flex items-center gap-3 text-sm">
              <span className="w-24 text-muted">{s}</span>
              <div className="flex-1 h-7 rounded-lg bg-soft overflow-hidden"><motion.div className="h-full rounded-lg bg-accent flex items-center justify-end pr-2 text-[11px] font-bold text-on-accent" initial={{ width: 0 }} animate={{ width: `${(counts[i] / Math.max(1, counts[0])) * 100}%` }} transition={{ duration: 0.7, delay: i * 0.08 }}>{counts[i]}</motion.div></div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 content-start">
        {[["Open pipeline", lakh(leads.filter((l) => l.stage !== "Won").reduce((t, l) => t + l.value, 0))], ["Won this month", lakh(won.reduce((t, l) => t + l.value, 0))], ["Conversion", `${Math.round((won.length / Math.max(1, leads.length)) * 100)}%`], ["Best source", "Website"]].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-line bg-card p-4"><div className="text-xs text-muted">{k}</div><div className="mt-1 font-display text-2xl font-bold">{v}</div></div>
        ))}
      </div>
    </div>
  );
}

function LeadDetail({ lead, move, addNote }: { lead: Lead; move: (id: string, s: Stage) => void; addNote: (n: string) => void }) {
  const [n, setN] = useState("");
  return (
    <div className="space-y-4">
      <div className="text-muted">{lead.need} · {inr(lead.value)} · from {lead.source}</div>
      <div className="flex flex-wrap gap-1.5">{STAGES.map((s) => <button key={s} onClick={() => move(lead.id, s)} aria-pressed={lead.stage === s} className={"h-8 px-3 rounded-full text-xs font-semibold border " + (lead.stage === s ? "bg-accent text-on-accent border-transparent" : "border-line")}>{s}</button>)}</div>
      <div className="flex gap-2"><a href="tel:0000000000" onClick={(e) => e.preventDefault()} className="btn-line h-10 flex-1"><Phone className="w-4 h-4" /> Call</a><a href={`https://wa.me/?text=${encodeURIComponent(`Hi ${lead.name.split(" ")[0]}, following up on your enquiry (sample)`)}`} target="_blank" rel="noreferrer" className="btn h-10 flex-1 bg-[#25D366] text-[#062b14]"><MessageCircle className="w-4 h-4" /> WhatsApp</a></div>
      <div>
        <div className="font-semibold text-sm mb-2">Activity</div>
        <ul className="space-y-1.5 text-sm max-h-40 overflow-y-auto">{[...lead.notes].reverse().map((x, i) => <li key={i} className="rounded-lg bg-soft px-3 py-2">{x}</li>)}{!lead.notes.length && <li className="text-muted">No activity yet.</li>}</ul>
        <form onSubmit={(e) => { e.preventDefault(); if (n.trim()) { addNote(n.trim()); setN(""); } }} className="mt-2 flex gap-2"><input value={n} onChange={(e) => setN(e.target.value)} placeholder="Add a note" aria-label="Add a note" className="field h-10 text-sm" /><button className="btn-accent h-10 px-4">Add</button></form>
      </div>
    </div>
  );
}

function AddLead({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (l: Lead) => void }) {
  const [f, setF] = useState({ name: "", need: "", value: "", source: SOURCES[0] });
  const [err, setErr] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (f.name.trim().length < 2) return setErr("Please enter a name.");
    if (!+f.value) return setErr("Please enter a deal value.");
    setErr("");
    onAdd({ id: "L" + Date.now(), name: f.name.trim(), need: f.need.trim() || "Enquiry", value: +f.value, source: f.source, stage: "New", notes: ["Added manually"] });
    setF({ name: "", need: "", value: "", source: SOURCES[0] });
  };
  return (
    <Modal open={open} onClose={onClose} title="Add a lead">
      <form onSubmit={submit} noValidate className="space-y-3">
        <input className="field" placeholder="Name" aria-label="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input className="field" placeholder="Looking for (e.g. 3 BHK, Kokapet)" aria-label="Looking for" value={f.need} onChange={(e) => setF({ ...f, need: e.target.value })} />
        <div className="grid grid-cols-2 gap-2">
          <input className="field" placeholder="Deal value ₹" aria-label="Deal value" inputMode="numeric" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value.replace(/\D/g, "") })} />
          <select className="field" aria-label="Source" value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        {err && <p className="text-sm text-red-400" role="alert">{err}</p>}
        <button className="btn-accent w-full h-11"><Users className="w-4 h-4" /> Add lead</button>
      </form>
    </Modal>
  );
}
