import { useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BarChart3, Bell, CheckCircle2, FileText, LayoutDashboard, Plus, Receipt, Search, Smartphone, Trash2, Users, Wallet } from "lucide-react";
import { inr, lakh } from "../models";
import { AppWindow, BarChart, Features, Flow, LineChart, Modal, Shell, Stat, TiltHero, useStored, useToast, Voices } from "../site";

type Inv = { no: string; cust: string; date: string; due: string; amount: number; status: "Paid" | "Due" | "Overdue" };
const CUSTOMERS = ["Sri Sai Traders", "Lakshmi Agencies", "Green Leaf Foods", "Royal Hardware", "Metro Pharma", "Vijaya Textiles"];
const d = (offset: number) => { const x = new Date(); x.setDate(x.getDate() + offset); return x.toISOString().slice(0, 10); };
const SEED: Inv[] = [
  { no: "INV-1048", cust: "Sri Sai Traders", date: d(-2), due: d(13), amount: 48380, status: "Due" },
  { no: "INV-1047", cust: "Metro Pharma", date: d(-5), due: d(10), amount: 126500, status: "Paid" },
  { no: "INV-1046", cust: "Lakshmi Agencies", date: d(-21), due: d(-6), amount: 32450, status: "Overdue" },
  { no: "INV-1045", cust: "Green Leaf Foods", date: d(-24), due: d(-9), amount: 71980, status: "Overdue" },
  { no: "INV-1044", cust: "Royal Hardware", date: d(-28), due: d(-13), amount: 18900, status: "Paid" },
  { no: "INV-1043", cust: "Vijaya Textiles", date: d(-30), due: d(-15), amount: 94200, status: "Paid" },
  { no: "INV-1042", cust: "Sri Sai Traders", date: d(-35), due: d(-20), amount: 56700, status: "Paid" },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SALES = [6.2, 7.1, 8.4, 7.6, 8.9, 9.8, 9.1, 10.6, 11.2, 12.4, 11.8, 13.6].map((x) => x * 1e5);
const fmtDate = (s: string) => new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export default function Billing() {
  return (
    <Shell slug="billing"
      brand={<span className="flex items-center gap-2"><span className="w-8 h-8 rounded-lg bg-accent text-on-accent grid place-items-center"><Receipt className="w-4 h-4" /></span><span className="font-display text-xl font-bold">Ledgerly</span></span>}
      nav={[["Live app", "app"], ["Features", "features"], ["How it fits", "flow"]]}>
      <TiltHero eyebrow="Custom billing dashboard" title="Know who owes you, at a glance." sub="Create GST invoices in seconds, see sales live, and chase overdue payments with one tap on WhatsApp." accentFrom={3}>
        <App />
      </TiltHero>
      <Features items={[
        { t: "GST invoices", d: "CGST/SGST or IGST worked out automatically, with your logo and a UPI QR on every PDF.", i: FileText },
        { t: "Payment reminders", d: "Overdue invoices get a polite WhatsApp or SMS reminder, automatically.", i: Bell },
        { t: "Live sales dashboard", d: "This month's sales, collections and dues, updated as invoices are paid.", i: LayoutDashboard },
        { t: "Customer ledgers", d: "Every customer's invoices, payments and balance in one place.", i: Users },
        { t: "UPI collections", d: "Customers pay by UPI from the invoice link. It marks itself as paid.", i: Wallet },
        { t: "Works on the phone", d: "Owners check sales and approve from the phone, staff bill from the desk.", i: Smartphone },
      ]} />
      <Flow steps={[["We map your process", "Your invoice format, tax rules, approvals and reports."], ["We build & import", "Your customers, items and old invoices are moved in."], ["Team goes live", "Logins for each staff member with the right permissions."], ["It grows with you", "Inventory, purchase or payroll added when you need them."]]} />
      <Voices eyebrow="Clients say" title="We stopped chasing payments." items={[{"text": "Overdue payments dropped by half in the first quarter. The WhatsApp reminders do the chasing.", "name": "Srinivasa Distributors", "role": "Owner · sample review"}, {"text": "Our accountant gets clean GST reports every month instead of a shoebox of bills.", "name": "Meena Traders", "role": "Accounts · sample review"}, {"text": "Invoices take seconds now, even on my phone at a customer's shop.", "name": "Ramesh Agencies", "role": "Sales head · sample review"}]} />
    </Shell>
  );
}

function App() {
  const [tab, setTab] = useState("dash");
  const [invs, setInvs] = useStored<Inv[]>("billing:invoices", SEED);
  const [toast, say] = useToast();
  const [creating, setCreating] = useState(false);
  const overdue = invs.filter((i) => i.status === "Overdue");
  return (
    <>
      <AppWindow title="ledgerly.app · Srinivasa Distributors" tab={tab} setTab={setTab}
        right={<button onClick={() => setCreating(true)} className="btn-accent h-7 px-3 text-xs"><Plus className="w-3.5 h-3.5" /> Invoice</button>}
        tabs={[{ k: "dash", t: "Dashboard", i: LayoutDashboard }, { k: "inv", t: "Invoices", i: FileText, badge: overdue.length }, { k: "cust", t: "Customers", i: Users }, { k: "rep", t: "Reports", i: BarChart3 }]}>
        {tab === "dash" && <Dash invs={invs} />}
        {tab === "inv" && <Invoices invs={invs} setInvs={setInvs} say={say} onNew={() => setCreating(true)} />}
        {tab === "cust" && <Customers invs={invs} />}
        {tab === "rep" && <Reports />}
      </AppWindow>
      <NewInvoice open={creating} onClose={() => setCreating(false)} next={`INV-${1049 + invs.length - SEED.length}`} onSave={(i) => { setInvs([i, ...invs]); setCreating(false); setTab("inv"); say(`${i.no} created for ${i.cust}`); }} />
      {toast}
    </>
  );
}

function Dash({ invs }: { invs: Inv[] }) {
  const due = invs.filter((i) => i.status !== "Paid").reduce((s, i) => s + i.amount, 0);
  const od = invs.filter((i) => i.status === "Overdue").reduce((s, i) => s + i.amount, 0);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Sales this month" value={lakh(SALES[11])} delta="▲ 15% vs last month" />
        <Stat label="Collected" value={lakh(SALES[11] * 0.78)} delta="78% of sales" />
        <Stat label="Outstanding" value={inr(due)} />
        <Stat label="Overdue" value={inr(od)} delta={`${invs.filter((i) => i.status === "Overdue").length} invoices`} good={false} />
      </div>
      <div className="rounded-2xl border border-line bg-card p-4">
        <div className="flex justify-between items-baseline"><div className="font-semibold">Monthly sales</div><div className="text-xs text-muted">Hover the line</div></div>
        <div className="mt-3"><LineChart name="Monthly sales" data={SALES} labels={MONTHS} fmt={lakh} /></div>
      </div>
      <div className="rounded-2xl border border-line bg-card p-4">
        <div className="font-semibold mb-2">Latest invoices</div>
        {invs.slice(0, 4).map((i) => <div key={i.no} className="flex justify-between py-2 border-t border-line text-sm first:border-0"><span><b>{i.no}</b> <span className="text-muted">· {i.cust}</span></span><span className="flex items-center gap-3"><Pill s={i.status} /><b className="tabular-nums">{inr(i.amount)}</b></span></div>)}
      </div>
    </div>
  );
}

function Pill({ s }: { s: Inv["status"] }) {
  const c = s === "Paid" ? "bg-green-100 text-green-700" : s === "Due" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700";
  return <span className={"rounded-full px-2 py-0.5 text-[11px] font-semibold " + c}>{s}</span>;
}

function Invoices({ invs, setInvs, say, onNew }: { invs: Inv[]; setInvs: (i: Inv[]) => void; say: (s: string) => void; onNew: () => void }) {
  const [f, setF] = useState("All");
  const [q, setQ] = useState("");
  const shown = invs.filter((i) => (f === "All" || i.status === f) && (i.no + i.cust).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-1.5">{["All", "Due", "Overdue", "Paid"].map((x) => <button key={x} onClick={() => setF(x)} aria-pressed={f === x} className={"h-8 px-3 rounded-full text-xs font-semibold border " + (f === x ? "bg-accent text-on-accent border-transparent" : "border-line")}>{x}</button>)}</div>
        <div className="flex gap-2">
          <label className="flex items-center gap-2 h-9 rounded-xl border border-line bg-card px-3"><Search className="w-4 h-4 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search invoices" className="w-28 sm:w-40 bg-transparent outline-none text-sm" /></label>
          <button onClick={onNew} className="btn-accent h-9 px-3 text-sm"><Plus className="w-4 h-4" /> New</button>
        </div>
      </div>
      <div className="mt-4 rounded-2xl border border-line bg-card overflow-x-auto" data-lenis-prevent>
        <table className="w-full min-w-[560px] text-sm">
          <thead><tr className="text-left text-xs text-muted"><th className="p-3">Invoice</th><th className="p-3">Customer</th><th className="p-3">Due</th><th className="p-3 text-right">Amount</th><th className="p-3">Status</th><th className="p-3" /></tr></thead>
          <tbody>
            <AnimatePresence initial={false}>
              {shown.map((i) => (
                <motion.tr key={i.no} layout initial={{ opacity: 0, backgroundColor: "var(--soft)" }} animate={{ opacity: 1, backgroundColor: "rgba(0,0,0,0)" }} exit={{ opacity: 0 }} className="border-t border-line">
                  <td className="p-3 font-semibold">{i.no}</td><td className="p-3">{i.cust}</td><td className="p-3 text-muted">{fmtDate(i.due)}</td>
                  <td className="p-3 text-right font-semibold tabular-nums">{inr(i.amount)}</td><td className="p-3"><Pill s={i.status} /></td>
                  <td className="p-3 text-right whitespace-nowrap">
                    {i.status !== "Paid" && <>
                      <button onClick={() => say(`Reminder sent to ${i.cust} on WhatsApp (sample)`)} className="text-xs font-semibold text-accent mr-3">Remind</button>
                      <button onClick={() => { setInvs(invs.map((x) => (x.no === i.no ? { ...x, status: "Paid" } : x))); say(`${i.no} marked as paid`); }} className="text-xs font-semibold inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Paid</button>
                    </>}
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
        {!shown.length && <p className="p-6 text-center text-muted text-sm">No invoices here.</p>}
      </div>
    </div>
  );
}

function Customers({ invs }: { invs: Inv[] }) {
  const rows = CUSTOMERS.map((c) => {
    const mine = invs.filter((i) => i.cust === c);
    return { c, billed: mine.reduce((s, i) => s + i.amount, 0), due: mine.filter((i) => i.status !== "Paid").reduce((s, i) => s + i.amount, 0), n: mine.length };
  }).sort((a, b) => b.due - a.due);
  const top = Math.max(1, ...rows.map((r) => r.billed));
  return (
    <div className="space-y-2">
      {rows.map((r, k) => (
        <motion.div key={r.c} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.05 }} className="rounded-2xl border border-line bg-card p-4 flex items-center gap-4">
          <span className="w-10 h-10 rounded-xl bg-soft grid place-items-center font-bold text-accent">{r.c[0]}</span>
          <div className="flex-1 min-w-0">
            <div className="font-semibold">{r.c}</div>
            <div className="mt-1.5 h-1.5 rounded-full bg-soft overflow-hidden"><motion.div className="h-full bg-accent" initial={{ width: 0 }} animate={{ width: `${(r.billed / top) * 100}%` }} transition={{ duration: 0.8 }} /></div>
          </div>
          <div className="text-right text-sm"><div className="tabular-nums">{inr(r.billed)} <span className="text-muted">billed</span></div><div className={r.due ? "text-red-500 font-semibold" : "text-muted"}>{r.due ? `${inr(r.due)} due` : "All paid"}</div></div>
        </motion.div>
      ))}
    </div>
  );
}

function Reports() {
  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="rounded-2xl border border-line bg-card p-4"><div className="font-semibold mb-3">Sales by product line (₹ lakh, this month)</div><BarChart name="Sales by product line" data={[4.2, 3.1, 2.6, 2.2, 1.5]} labels={["FMCG", "Pharma", "Hardware", "Textiles", "Other"]} fmt={(n) => n + "L"} /></div>
      <div className="rounded-2xl border border-line bg-card p-4">
        <div className="font-semibold mb-3">GST summary (this month)</div>
        {[["Taxable value", 1152542], ["CGST 9%", 103729], ["SGST 9%", 103729], ["Total with GST", 1360000]].map(([k, v], i) => <div key={k as string} className={"flex justify-between py-2.5 text-sm " + (i ? "border-t border-line" : "") + (i === 3 ? " font-bold" : "")}><span className={i === 3 ? "" : "text-muted"}>{k}</span><span className="tabular-nums">{inr(v as number)}</span></div>)}
        <button className="btn-line h-9 mt-3 text-xs w-full">Export for GSTR-1 (sample)</button>
      </div>
    </div>
  );
}

function NewInvoice({ open, onClose, onSave, next }: { open: boolean; onClose: () => void; onSave: (i: Inv) => void; next: string }) {
  const [cust, setCust] = useState(CUSTOMERS[0]);
  const [gst, setGst] = useState(18);
  const [rows, setRows] = useState([{ d: "Sunflower oil 15 L tin", q: 10, r: 2150 }]);
  const [err, setErr] = useState("");
  const sub = useMemo(() => rows.reduce((s, r) => s + r.q * r.r, 0), [rows]);
  const tax = (sub * gst) / 100;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (rows.some((r) => !r.d.trim() || r.q <= 0 || r.r <= 0)) return setErr("Every line needs a description, quantity and rate.");
    setErr("");
    onSave({ no: next, cust, date: d(0), due: d(15), amount: Math.round(sub + tax), status: "Due" });
    setRows([{ d: "", q: 1, r: 0 }]);
  };
  return (
    <Modal open={open} onClose={onClose} title={`New invoice · ${next}`}>
      <form onSubmit={submit} noValidate className="space-y-3">
        <div className="grid grid-cols-[1fr_110px] gap-2">
          <select value={cust} onChange={(e) => setCust(e.target.value)} className="field" aria-label="Customer">{CUSTOMERS.map((c) => <option key={c}>{c}</option>)}</select>
          <select value={gst} onChange={(e) => setGst(+e.target.value)} className="field" aria-label="GST rate">{[5, 12, 18, 28].map((g) => <option key={g} value={g}>GST {g}%</option>)}</select>
        </div>
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_56px_80px_32px] gap-2 items-center">
            <input className="field h-10 text-sm" placeholder="Item" aria-label="Item" value={r.d} onChange={(e) => setRows(rows.map((x, k) => (k === i ? { ...x, d: e.target.value } : x)))} />
            <input className="field h-10 text-sm px-2" inputMode="numeric" aria-label="Quantity" value={r.q || ""} onChange={(e) => setRows(rows.map((x, k) => (k === i ? { ...x, q: +e.target.value.replace(/\D/g, "") } : x)))} />
            <input className="field h-10 text-sm px-2" inputMode="numeric" aria-label="Rate" value={r.r || ""} onChange={(e) => setRows(rows.map((x, k) => (k === i ? { ...x, r: +e.target.value.replace(/\D/g, "") } : x)))} />
            <button type="button" onClick={() => setRows(rows.filter((_, k) => k !== i))} disabled={rows.length === 1} aria-label="Remove line" className="text-muted disabled:opacity-30"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setRows([...rows, { d: "", q: 1, r: 0 }])} className="text-sm font-semibold text-accent">+ Add line</button>
        <div className="rounded-2xl bg-soft p-4 text-sm space-y-1.5">
          <div className="flex justify-between"><span className="text-muted">Taxable value</span><span>{inr(sub)}</span></div>
          <div className="flex justify-between"><span className="text-muted">CGST {gst / 2}%</span><span>{inr(tax / 2)}</span></div>
          <div className="flex justify-between"><span className="text-muted">SGST {gst / 2}%</span><span>{inr(tax / 2)}</span></div>
          <div className="flex justify-between font-bold text-base pt-1 border-t border-line"><span>Total</span><span>{inr(sub + tax)}</span></div>
        </div>
        {err && <p className="text-sm text-red-500" role="alert">{err}</p>}
        <button className="btn-accent w-full h-11">Create invoice</button>
      </form>
    </Modal>
  );
}
