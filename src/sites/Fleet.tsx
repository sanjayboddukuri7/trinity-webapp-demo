import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BarChart3, Camera, Clock, MapPin, Map as MapIcon, Navigation, Package, Route, Smartphone, UserCheck, Users } from "lucide-react";
import { AppWindow, BarChart, Features, Flow, Shell, Stat, TiltHero, useStored, useToast, Voices } from "../site";
import { reducedMotion } from "../trinity/kit";

const ROADS = [
  "M40 300 C 160 260, 220 120, 380 140 S 600 220, 760 90",
  "M60 60 C 200 100, 260 260, 420 280 S 640 320, 760 300",
  "M120 380 C 220 300, 300 330, 400 220 S 520 60, 700 40",
  "M20 180 L 260 190 L 420 120 L 560 180 L 780 170",
];
const VEH = [
  { id: "TS09 UB 4471", d: "Ravi", road: 0, dur: 26, color: "#2DD4BF", load: "8 drops left" },
  { id: "TS07 EA 1190", d: "Salman", road: 1, dur: 32, color: "#FBBF24", load: "5 drops left" },
  { id: "TS08 HC 7302", d: "Kiran", road: 2, dur: 22, color: "#F472B6", load: "11 drops left" },
  { id: "TS10 KL 2045", d: "Prakash", road: 3, dur: 36, color: "#60A5FA", load: "Returning" },
];
type Order = { id: string; to: string; area: string; items: string; status: "Unassigned" | "Assigned" | "Out for delivery" | "Delivered"; driver?: string };
const SEED: Order[] = [
  { id: "#5531", to: "Hotel Grand Kakatiya", area: "Begumpet", items: "40 × 20 L water cans", status: "Unassigned" },
  { id: "#5532", to: "Sri Venkateswara Mess", area: "Ameerpet", items: "12 × 20 L, 4 × gas", status: "Unassigned" },
  { id: "#5533", to: "Cyber Towers, B block", area: "Madhapur", items: "25 × 20 L water cans", status: "Unassigned" },
  { id: "#5528", to: "Apollo Pharmacy", area: "Kondapur", items: "6 × 20 L", status: "Out for delivery", driver: "Ravi" },
  { id: "#5527", to: "Green Park Apartments", area: "Gachibowli", items: "30 × 20 L", status: "Out for delivery", driver: "Kiran" },
  { id: "#5521", to: "St. Mary's School", area: "Secunderabad", items: "18 × 20 L", status: "Delivered", driver: "Salman" },
];

export default function Fleet() {
  return (
    <Shell slug="fleet"
      brand={<span className="flex items-center gap-2"><span className="w-8 h-8 rounded-lg bg-accent text-on-accent grid place-items-center"><Navigation className="w-4 h-4" /></span><span className="font-display text-xl font-bold">FleetTrack</span></span>}
      nav={[["Live app", "app"], ["Features", "features"], ["How it fits", "flow"]]}>
      <TiltHero eyebrow="Custom delivery & field operations app" title="Every vehicle and every order, live." sub="See where your drivers are, assign today's orders in two taps, and get photo proof of every delivery. No more calling drivers to ask where they are." accentFrom={3}>
        <App />
      </TiltHero>
      <Features items={[
        { t: "Live GPS map", d: "Every driver on one map, from their phone. No extra hardware.", i: MapIcon },
        { t: "Smart assigning", d: "Orders go to the nearest free driver, or you choose.", i: UserCheck },
        { t: "Route planning", d: "The best order of drops, so fuel and time are saved.", i: Route },
        { t: "Proof of delivery", d: "Photo, signature or OTP at every drop, with the time and place.", i: Camera },
        { t: "Driver app", d: "A simple Android app in Telugu, Hindi or English.", i: Smartphone },
        { t: "Customer updates", d: "Customers get an SMS with a tracking link when the order leaves.", i: Package },
      ]} />
      <Flow steps={[["Add vehicles & drivers", "Drivers install the app and sign in with their number."], ["Bring in orders", "From your website, WhatsApp, phone or Excel."], ["Dispatch", "Assign in two taps and watch the map."], ["Review", "Daily reports on deliveries, delays and fuel."]]} />
      <Voices eyebrow="Clients say" title="No more calling drivers." items={[{"text": "Customers get a live link, so our phones stopped ringing with 'where is my order'.", "name": "AquaPure Water Supply", "role": "Operations head · sample review"}, {"text": "Photo proof at every drop ended our delivery disputes overnight.", "name": "FreshBasket", "role": "Owner · sample review"}, {"text": "Fuel and route reports cut our costs in the first two months.", "name": "Swift Logistics", "role": "Fleet manager · sample review"}]} />
    </Shell>
  );
}

function App() {
  const [tab, setTab] = useState("map");
  const [orders, setOrders] = useStored<Order[]>("fleet:orders", SEED);
  const [toast, say] = useToast();
  const un = orders.filter((o) => o.status === "Unassigned").length;
  const assign = (id: string, driver: string) => {
    setOrders(orders.map((o) => (o.id === id ? { ...o, driver, status: "Assigned" } : o)));
    say(`${id} sent to ${driver}'s app`);
    setTimeout(() => setOrders((os) => os.map((o) => (o.id === id && o.status === "Assigned" ? { ...o, status: "Out for delivery" } : o))), 2500);
  };
  return (
    <>
      <AppWindow title="fleettrack.app · AquaPure Water Supply, Hyderabad" tab={tab} setTab={setTab}
        tabs={[{ k: "map", t: "Live map", i: MapIcon }, { k: "orders", t: "Orders", i: Package, badge: un }, { k: "drivers", t: "Drivers", i: Users }, { k: "reports", t: "Reports", i: BarChart3 }]}>
        {tab === "map" && <LiveMap orders={orders} />}
        {tab === "orders" && <Orders orders={orders} assign={assign} deliver={(id) => { setOrders(orders.map((o) => (o.id === id ? { ...o, status: "Delivered" } : o))); say(`${id} delivered · photo proof saved`); }} />}
        {tab === "drivers" && <Drivers orders={orders} />}
        {tab === "reports" && (
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-line bg-card p-4"><div className="font-semibold mb-3">Deliveries this week</div><BarChart name="Deliveries this week" data={[142, 158, 131, 166, 174, 189, 96]} labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]} /></div>
            <div className="grid grid-cols-2 gap-3 content-start">
              <Stat label="On time" value="94%" delta="▲ 6% since GPS" />
              <Stat label="Avg drop time" value="11 min" delta="▼ 4 min" />
              <Stat label="Fuel this week" value="₹18,400" delta="▼ 12%" />
              <Stat label="Failed drops" value="7" delta="Customer not home" good={false} />
            </div>
          </div>
        )}
      </AppWindow>
      {toast}
    </>
  );
}

function LiveMap({ orders }: { orders: Order[] }) {
  const [sel, setSel] = useState(VEH[0].id);
  const [tick, setTick] = useState(0);
  useEffect(() => { const t = setInterval(() => setTick((x) => x + 1), 3000); return () => clearInterval(t); }, []);
  const rm = reducedMotion();
  const v = VEH.find((x) => x.id === sel)!;
  return (
    <div className="grid lg:grid-cols-[1fr_240px] gap-4">
      <div className="relative rounded-2xl border border-line overflow-hidden bg-[#0A1B1E]">
        <svg viewBox="0 0 800 400" className="w-full h-auto block" role="img" aria-label="Map with four delivery vehicles moving on their routes">
          <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#12292C" strokeWidth="1" /></pattern></defs>
          <rect width="800" height="400" fill="url(#grid)" />
          <path d="M0 250 Q 200 230 300 330 T 800 360" fill="none" stroke="#123A45" strokeWidth="28" opacity="0.7" />
          {ROADS.map((d, i) => <path key={i} d={d} fill="none" stroke={VEH[i].id === sel ? VEH[i].color : "#24464B"} strokeWidth={VEH[i].id === sel ? 5 : 8} strokeLinecap="round" opacity={VEH[i].id === sel ? 0.7 : 1} />)}
          {VEH.map((x) => (
            <g key={x.id} onClick={() => setSel(x.id)} style={{ cursor: "pointer" }} role="button" aria-label={`${x.id}, driver ${x.d}`}>
              <circle r={sel === x.id ? 17 : 13} fill={x.color} stroke="#071416" strokeWidth={3} />
              <path d="M-7 -3h8v7h-8z M1 -1h4l2 3v2h-6z" fill="#042F2B" />
              {rm ? <animateMotion dur="1s" fill="freeze" keyPoints="0.5;0.5" keyTimes="0;1" calcMode="linear" path={ROADS[x.road]} /> : <animateMotion dur={`${x.dur}s`} repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear" path={ROADS[x.road]} />}
            </g>
          ))}
          {[[380, 140, "Begumpet"], [420, 280, "Ameerpet"], [560, 180, "Madhapur"], [700, 40, "Kondapur"], [160, 300, "Secunderabad"]].map(([x, y, t]) => <g key={t as string}><circle cx={x as number} cy={y as number} r={4} fill="#8DB0AC" /><text x={(x as number) + 8} y={(y as number) - 8} fill="#8DB0AC" fontSize="13">{t}</text></g>)}
        </svg>
      </div>
      <div className="space-y-2">
        {VEH.map((x) => (
          <button key={x.id} onClick={() => setSel(x.id)} aria-pressed={sel === x.id} className={"w-full text-left rounded-xl border p-3 transition-colors " + (sel === x.id ? "border-accent bg-soft" : "border-line bg-card")}>
            <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: x.color }} /><b className="text-sm">{x.d}</b><span className="ml-auto text-[11px] text-muted">{x.id}</span></div>
            <div className="text-xs text-muted mt-1">{x.load}</div>
          </button>
        ))}
        <AnimatePresence mode="wait">
          <motion.div key={sel + tick} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="rounded-xl border border-line bg-card p-3 text-xs space-y-1">
            <div className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-accent" /> Updated just now</div>
            <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-accent" /> {28 + ((tick * 3 + v.dur) % 17)} km/h · {orders.filter((o) => o.driver === v.d && o.status !== "Delivered").length} open orders</div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Orders({ orders, assign, deliver }: { orders: Order[]; assign: (id: string, d: string) => void; deliver: (id: string) => void }) {
  const color: Record<Order["status"], string> = { Unassigned: "bg-red-500/20 text-red-300", Assigned: "bg-amber-500/20 text-amber-300", "Out for delivery": "bg-sky-500/20 text-sky-300", Delivered: "bg-green-500/20 text-green-300" };
  return (
    <div className="space-y-2">
      <AnimatePresence initial={false}>
        {orders.map((o) => (
          <motion.div layout key={o.id} className="rounded-2xl border border-line bg-card p-4 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[200px]"><div className="font-semibold">{o.id} · {o.to}</div><div className="text-sm text-muted">{o.area} · {o.items}</div></div>
            <motion.span key={o.status} initial={{ scale: 0.8 }} animate={{ scale: 1 }} className={"rounded-full px-2.5 py-1 text-xs font-semibold " + color[o.status]}>{o.status}{o.driver ? ` · ${o.driver}` : ""}</motion.span>
            {o.status === "Unassigned" && (
              <select defaultValue="" onChange={(e) => e.target.value && assign(o.id, e.target.value)} aria-label={`Assign ${o.id} to a driver`} className="h-9 rounded-xl border border-line bg-bg px-3 text-sm">
                <option value="" disabled>Assign driver</option>
                {VEH.map((v) => <option key={v.d} value={v.d}>{v.d} · {v.load}</option>)}
              </select>
            )}
            {o.status === "Out for delivery" && <button onClick={() => deliver(o.id)} className="btn-line h-9 px-3 text-sm"><Camera className="w-4 h-4" /> Mark delivered</button>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function Drivers({ orders }: { orders: Order[] }) {
  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {VEH.map((v, i) => {
        const done = orders.filter((o) => o.driver === v.d && o.status === "Delivered").length + [18, 14, 21, 9][i];
        return (
          <motion.div key={v.d} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="rounded-2xl border border-line bg-card p-4">
            <div className="flex items-center gap-3"><span className="w-11 h-11 rounded-xl grid place-items-center font-bold text-[#042F2B]" style={{ background: v.color }}>{v.d[0]}</span><div><div className="font-semibold">{v.d}</div><div className="text-xs text-muted">{v.id}</div></div><span className="ml-auto text-xs text-accent">● On duty</span></div>
            <div className="mt-3 grid grid-cols-3 text-center text-sm"><div><b className="block text-lg">{done}</b><span className="text-xs text-muted">Today</span></div><div><b className="block text-lg">{[4.8, 4.6, 4.9, 4.5][i]}</b><span className="text-xs text-muted">Rating</span></div><div><b className="block text-lg">{[96, 91, 98, 88][i]}%</b><span className="text-xs text-muted">On time</span></div></div>
          </motion.div>
        );
      })}
    </div>
  );
}
