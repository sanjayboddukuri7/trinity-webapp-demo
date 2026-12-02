import type { Theme } from "./trinity/kit";

/* Four sample custom web apps. Every company, person and number here is made up. */

export type ModelInfo = { slug: string; name: string; kind: string; usedBy: string; special: string; color: string; theme: Theme };

export const MODELS: ModelInfo[] = [
  {
    slug: "billing",
    name: "Ledgerly",
    kind: "Billing & business dashboard",
    usedBy: "Distributors, traders, agencies and any business that sends invoices and tracks payments",
    special: "Live sales dashboard, GST invoices you can create, and overdue payment follow-ups",
    color: "#4F46E5",
    theme: { bg: "#F6F7FB", text: "#111827", muted: "#5B6475", accent: "#4F46E5", accentText: "#FFFFFF", card: "#FFFFFF", line: "#E3E6EF", soft: "#EEF0F8", display: '"Space Grotesk", Inter, sans-serif' },
  },
  {
    slug: "crm",
    name: "PipeFlow CRM",
    kind: "Sales CRM",
    usedBy: "Real estate, education counsellors, insurance, B2B sales teams and agencies",
    special: "Drag leads across a sales pipeline, see the deal value move, and log follow-ups",
    color: "#A855F7",
    theme: { bg: "#0E0B16", text: "#F2EEFB", muted: "#A59CBC", accent: "#A855F7", accentText: "#FFFFFF", card: "#171222", line: "#2A2238", soft: "#1F182D", display: '"Space Grotesk", Inter, sans-serif', dark: true },
  },
  {
    slug: "school",
    name: "Campus Connect",
    kind: "School & parent portal",
    usedBy: "Schools, colleges, coaching centres, hostels and training institutes",
    special: "Attendance calendar, marks chart, fee payment and a timetable for parents",
    color: "#EA580C",
    theme: { bg: "#FFF8F1", text: "#2B1A0E", muted: "#7A6352", accent: "#EA580C", accentText: "#FFFFFF", card: "#FFFFFF", line: "#F1E2D3", soft: "#FCEEE0", display: '"Fraunces", Georgia, serif' },
  },
  {
    slug: "fleet",
    name: "FleetTrack",
    kind: "Delivery & field operations",
    usedBy: "Logistics, delivery, field service, water and gas suppliers, any team on the move",
    special: "Vehicles moving on a live map, orders you can assign to drivers, and delivery status",
    color: "#14B8A6",
    theme: { bg: "#071416", text: "#E7F6F4", muted: "#8DB0AC", accent: "#2DD4BF", accentText: "#042F2B", card: "#0D1F22", line: "#1B3438", soft: "#12292C", display: '"Space Grotesk", Inter, sans-serif', dark: true },
  },
];

export const getModel = (slug: string) => MODELS.find((m) => m.slug === slug);
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const lakh = (n: number) => (n >= 1e5 ? "₹" + (n / 1e5).toFixed(n >= 1e7 ? 0 : 1) + "L" : inr(n));
