import { useEffect, type ComponentType } from "react";
import { MODELS, getModel } from "./models";
import { landOnModel, useRoute, useSmoothScroll } from "./trinity/kit";
import Home from "./Home";
import Billing from "./sites/Billing";
import Crm from "./sites/Crm";
import School from "./sites/School";
import Fleet from "./sites/Fleet";

const SITES: Record<string, ComponentType> = { billing: Billing, crm: Crm, school: School, fleet: Fleet };

landOnModel(MODELS.map((m) => m.slug));

export default function App() {
  useSmoothScroll();
  const [slug] = useRoute();
  const m = slug ? getModel(slug) : undefined;
  useEffect(() => {
    document.title = m ? `${m.name} · Custom Web App (Prototype) by Trinity Tech` : "Custom Web App (Prototype) — web apps by Trinity Tech";
  }, [m]);
  const Site = m ? SITES[m.slug] : null;
  return Site ? <Site key={m!.slug} /> : <Home />;
}
