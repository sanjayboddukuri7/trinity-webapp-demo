import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Bell, BookOpen, Bus, CalendarDays, CheckCircle2, GraduationCap, Home, IndianRupee, Megaphone, MessageSquare, School as SchoolIcon, Smartphone, Table } from "lucide-react";
import { inr } from "../models";
import { AppWindow, BarChart, Features, Flow, Modal, Shell, Stat, TiltHero, useStored, useToast, Voices } from "../site";

const KIDS = [
  { id: "aarav", n: "Aarav", cls: "Class 7 B", roll: 14, marks: { "Unit test 2": [78, 92, 85, 71, 88, 95], "Half-yearly": [82, 88, 90, 76, 84, 91] } },
  { id: "diya", n: "Diya", cls: "Class 3 A", roll: 6, marks: { "Unit test 2": [94, 89, 97, 92, 90, 98], "Half-yearly": [91, 93, 95, 88, 94, 96] } },
];
const SUBJECTS = ["Maths", "Science", "English", "Telugu", "Social", "Computers"];
const FEES = [
  { k: "t3", t: "Term 3 tuition fee", amt: 28500, due: 10 },
  { k: "bus", t: "Transport (Dec–Feb)", amt: 7800, due: 15 },
  { k: "trip", t: "Science fair trip", amt: 1200, due: 20 },
];
const TT = [
  ["Maths", "English", "Science", "Telugu", "Games", "Social", "Computers"],
  ["Science", "Maths", "Social", "English", "Art", "Telugu", "Library"],
  ["English", "Telugu", "Maths", "Science", "Computers", "Social", "Music"],
  ["Social", "Science", "English", "Maths", "Games", "Telugu", "Value ed."],
  ["Telugu", "Computers", "Maths", "English", "Science", "Art", "Social"],
  ["Maths", "Science", "English", "Activity", "Activity", "—", "—"],
];
const PERIODS = ["8:30", "9:20", "10:10", "11:10", "12:00", "1:30", "2:20"];
const NOTICES = [
  ["Annual Day rehearsals", "Students in the dance and drama teams stay till 4:30 pm from Monday."],
  ["Winter uniform", "Navy sweaters are allowed from 1 December."],
  ["PTM on Saturday", "Parent–teacher meeting, 9 am to 12 pm. Book a 10-minute slot with the class teacher."],
];

export default function School() {
  return (
    <Shell slug="school"
      brand={<span className="flex items-center gap-2"><span className="w-8 h-8 rounded-lg bg-accent text-on-accent grid place-items-center"><GraduationCap className="w-4 h-4" /></span><span className="font-display text-xl font-bold">Campus Connect</span></span>}
      nav={[["Live app", "app"], ["Features", "features"], ["How it fits", "flow"]]}>
      <TiltHero eyebrow="Custom school ERP & parent app" title="Everything about your child, in one place." sub="Parents see attendance, marks, homework and fees. Teachers mark attendance in seconds. The office stops chasing fee payments." accentFrom={3}>
        <App />
      </TiltHero>
      <Features items={[
        { t: "Attendance in 30 seconds", d: "Teachers tap absentees on the phone. Parents get an SMS right away.", i: CheckCircle2 },
        { t: "Report cards", d: "Marks entry by teachers, CBSE/State formats, PDF report cards.", i: BookOpen },
        { t: "Online fees", d: "UPI and card payments, receipts, reminders and dues reports.", i: IndianRupee },
        { t: "Circulars & homework", d: "Send to a class, a section or the whole school with one click.", i: Megaphone },
        { t: "Bus tracking", d: "Parents see where the school bus is and when it will reach.", i: Bus },
        { t: "Parent app", d: "Android and iPhone app with the school's own name and logo.", i: Smartphone },
      ]} />
      <Flow steps={[["Set up classes", "Classes, sections, subjects, staff and fee plans."], ["Import students", "From your Excel sheets, in one go."], ["Teachers go live", "A short training and they're marking attendance."], ["Parents join", "They log in with their phone number. No passwords."]]} />
      <Voices eyebrow="Schools and parents say" title="Parents finally know what's happening." items={[{"text": "Fee collection is on time now. Parents pay on the app the day the reminder goes out.", "name": "Little Flower High School", "role": "Principal · sample review"}, {"text": "I see my daughter's attendance and homework every day without calling the class teacher.", "name": "Parent of Class 6", "role": "Parent · sample review"}, {"text": "Attendance used to take ten minutes a class. Now it takes thirty seconds.", "name": "Maths teacher", "role": "Teacher · sample review"}]} />
    </Shell>
  );
}

function App() {
  const [tab, setTab] = useState("home");
  const [kid, setKid] = useState(KIDS[0].id);
  const [paid, setPaid] = useStored<Record<string, string>>("school:paid", {});
  const [toast, say] = useToast();
  const k = KIDS.find((x) => x.id === kid)!;
  const dueCount = FEES.filter((f) => !paid[kid + f.k]).length;
  return (
    <>
      <AppWindow title="campusconnect.app · Little Flower High School" tab={tab} setTab={setTab}
        right={<div className="flex rounded-full border border-line p-0.5">{KIDS.map((x) => <button key={x.id} onClick={() => setKid(x.id)} aria-pressed={kid === x.id} className={"h-6 px-3 rounded-full text-xs font-semibold " + (kid === x.id ? "bg-accent text-on-accent" : "")}>{x.n}</button>)}</div>}
        tabs={[{ k: "home", t: "Overview", i: Home }, { k: "att", t: "Attendance", i: CalendarDays }, { k: "marks", t: "Marks", i: BookOpen }, { k: "fees", t: "Fees", i: IndianRupee, badge: dueCount }, { k: "tt", t: "Timetable", i: Table }, { k: "notice", t: "Notices", i: Bell, badge: NOTICES.length }]}>
        <div className="sm:hidden mb-3 flex rounded-full border border-line p-0.5 w-fit">{KIDS.map((x) => <button key={x.id} onClick={() => setKid(x.id)} aria-pressed={kid === x.id} className={"h-8 px-4 rounded-full text-xs font-semibold " + (kid === x.id ? "bg-accent text-on-accent" : "")}>{x.n}</button>)}</div>
        {tab === "home" && <Overview k={k} due={FEES.filter((f) => !paid[kid + f.k]).reduce((s, f) => s + f.amt, 0)} go={setTab} />}
        {tab === "att" && <Attendance kid={kid} />}
        {tab === "marks" && <Marks k={k} />}
        {tab === "fees" && <Fees kid={kid} paid={paid} pay={(key, r) => { setPaid({ ...paid, [key]: r }); say(`Paid. Receipt ${r}`); }} />}
        {tab === "tt" && <Timetable />}
        {tab === "notice" && <ul className="space-y-2">{NOTICES.map(([t, d], i) => <motion.li key={t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="rounded-2xl border border-line bg-card p-4"><div className="font-semibold flex items-center gap-2"><Megaphone className="w-4 h-4 text-accent" /> {t}</div><p className="text-sm text-muted mt-1">{d}</p></motion.li>)}</ul>}
      </AppWindow>
      {toast}
    </>
  );
}

function Overview({ k, due, go }: { k: (typeof KIDS)[number]; due: number; go: (t: string) => void }) {
  const avg = Math.round(k.marks["Half-yearly"].reduce((a, b) => a + b, 0) / SUBJECTS.length);
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-accent text-on-accent p-5 flex items-center gap-4">
        <span className="w-14 h-14 rounded-2xl bg-white/20 grid place-items-center font-display text-2xl font-bold">{k.n[0]}</span>
        <div><div className="font-display text-2xl font-bold">{k.n}</div><div className="opacity-80 text-sm">{k.cls} · Roll no. {k.roll}</div></div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Attendance this term" value={k.id === "aarav" ? "94%" : "97%"} delta="Above class average" />
        <Stat label="Half-yearly average" value={`${avg}%`} delta="▲ 4 from unit test" />
        <Stat label="Fees due" value={due ? inr(due) : "All paid"} good={!due} delta={due ? "Pay before 10th" : undefined} />
        <Stat label="Next exam" value="Mon, 15 Dec" delta="Unit test 3" />
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {([["Homework", "Maths: Ex 7.2 Q1–10\nEnglish: Essay on winter", BookOpen, "marks"], ["Bus 7", "Reaches your stop at 7:42 am", Bus, "home"], ["Message teacher", "Mrs. Lakshmi (class teacher)", MessageSquare, "notice"]] as const).map(([t, d, I, go2]) => (
          <button key={t} onClick={() => go(go2)} className="text-left rounded-2xl border border-line bg-card p-4 hover:border-accent transition-colors"><I className="w-5 h-5 text-accent" /><div className="mt-2 font-semibold">{t}</div><div className="text-sm text-muted whitespace-pre-line">{d}</div></button>
        ))}
      </div>
    </div>
  );
}

function Attendance({ kid }: { kid: string }) {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const count = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const cells = useMemo(() => Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), i + 1);
    if (d > now) return "future";
    if (d.getDay() === 0) return "holiday";
    return (i * 7 + kid.length * 3) % 13 === 0 ? "absent" : "present";
  }), [kid, count]); // eslint-disable-line react-hooks/exhaustive-deps
  const color: Record<string, string> = { present: "bg-green-500 text-white", absent: "bg-red-500 text-white", holiday: "bg-soft text-muted", future: "border border-line text-muted" };
  return (
    <div className="max-w-md">
      <div className="font-display text-xl font-bold">{now.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</div>
      <div className="mt-3 grid grid-cols-7 gap-1.5 text-center text-xs text-muted">{["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <div key={i}>{d}</div>)}</div>
      <div className="mt-1 grid grid-cols-7 gap-1.5">
        {Array.from({ length: lead }).map((_, i) => <div key={"x" + i} />)}
        {cells.map((c, i) => <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.012 }} className={"aspect-square rounded-lg grid place-items-center text-sm font-semibold " + color[c]}>{i + 1}</motion.div>)}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs"><span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-green-500" /> Present {cells.filter((c) => c === "present").length}</span><span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-500" /> Absent {cells.filter((c) => c === "absent").length}</span><span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-soft" /> Holiday</span></div>
    </div>
  );
}

function Marks({ k }: { k: (typeof KIDS)[number] }) {
  const [exam, setExam] = useState<keyof (typeof KIDS)[number]["marks"]>("Half-yearly");
  const m = k.marks[exam];
  return (
    <div>
      <div className="flex gap-1.5">{(Object.keys(k.marks) as (keyof typeof k.marks)[]).map((e) => <button key={e} onClick={() => setExam(e)} aria-pressed={exam === e} className={"h-8 px-3 rounded-full text-xs font-semibold border " + (exam === e ? "bg-accent text-on-accent border-transparent" : "border-line")}>{e}</button>)}</div>
      <div className="mt-5 rounded-2xl border border-line bg-card p-4" key={exam + k.id}><BarChart name={`${k.n} ${exam} marks`} data={m} labels={SUBJECTS.map((s) => s.slice(0, 4))} max={100} fmt={(n) => `${n}/100`} /></div>
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">{SUBJECTS.map((s, i) => <div key={s} className="rounded-xl bg-soft px-3 py-2 flex justify-between"><span>{s}</span><b>{m[i]} · {m[i] >= 91 ? "A1" : m[i] >= 81 ? "A2" : m[i] >= 71 ? "B1" : "B2"}</b></div>)}</div>
    </div>
  );
}

function Fees({ kid, paid, pay }: { kid: string; paid: Record<string, string>; pay: (k: string, r: string) => void }) {
  const [paying, setPaying] = useState<(typeof FEES)[number] | null>(null);
  const [step, setStep] = useState(0);
  const month = new Date().toLocaleDateString("en-IN", { month: "short" });
  return (
    <div className="space-y-2">
      {FEES.map((f) => {
        const r = paid[kid + f.k];
        return (
          <div key={f.k} className="rounded-2xl border border-line bg-card p-4 flex items-center gap-4">
            <IndianRupee className="w-5 h-5 text-accent" />
            <div className="flex-1"><div className="font-semibold">{f.t}</div><div className="text-sm text-muted">{r ? `Paid · Receipt ${r}` : `Due ${f.due} ${month}`}</div></div>
            <b className="tabular-nums">{inr(f.amt)}</b>
            {r ? <span className="text-green-600 inline-flex items-center gap-1 text-sm font-semibold"><CheckCircle2 className="w-4 h-4" /> Paid</span> : <button onClick={() => { setPaying(f); setStep(0); }} className="btn-accent h-9 px-4 text-sm">Pay</button>}
          </div>
        );
      })}
      <Modal open={!!paying} onClose={() => setPaying(null)} title={paying?.t || ""}>
        {paying && (step === 0 ? (
          <div className="space-y-3">
            <div className="font-display text-4xl font-bold">{inr(paying.amt)}</div>
            {["UPI (GPay, PhonePe, Paytm)", "Debit / credit card", "Net banking"].map((m) => <button key={m} onClick={() => { setStep(1); setTimeout(() => { pay(kid + paying.k, "RCPT-" + Math.random().toString(36).slice(2, 7).toUpperCase()); setPaying(null); }, 1400); }} className="w-full h-12 rounded-xl border border-line text-left px-4 font-medium hover:border-accent">{m}</button>)}
            <p className="text-xs text-muted">Prototype: no money moves. In the real app this opens Razorpay or your bank's gateway.</p>
          </div>
        ) : (
          <div className="py-8 text-center"><motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="inline-block w-10 h-10 rounded-full border-4 border-line border-t-accent" /><p className="mt-3 text-muted">Confirming payment…</p></div>
        ))}
      </Modal>
    </div>
  );
}

function Timetable() {
  const today = (new Date().getDay() + 6) % 7;
  return (
    <div className="rounded-2xl border border-line bg-card overflow-x-auto" data-lenis-prevent>
      <table className="w-full min-w-[620px] text-sm">
        <thead><tr><th className="p-2 text-left text-xs text-muted">Day</th>{PERIODS.map((p) => <th key={p} className="p-2 text-xs text-muted font-medium">{p}</th>)}</tr></thead>
        <tbody>
          {TT.map((row, i) => (
            <tr key={i} className={"border-t border-line " + (i === today ? "bg-soft" : "")}>
              <td className="p-2 font-semibold whitespace-nowrap">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][i]} {i === today && <span className="text-[10px] text-accent">TODAY</span>}</td>
              {row.map((s, j) => <td key={j} className="p-1"><div className={"rounded-lg px-2 py-1.5 text-center text-xs " + (i === today ? "bg-card border border-line font-semibold" : "")}>{s}</div></td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="p-3 text-xs text-muted flex items-center gap-1.5"><SchoolIcon className="w-3.5 h-3.5" /> Lunch 12:50 – 1:30</div>
    </div>
  );
}
