/**
 * Every Trinity Tech prototype, so each one can point to the others.
 * Shared file: keep the same copy in every prototype project.
 */
export type ProtoKey =
  | "business" | "ecommerce" | "booking" | "webapp" | "portfolio" | "restaurant" | "shop" | "blog"
  | "agency" | "educational" | "quiz" | "landing" | "invitation" | "survey" | "gallery";

export type Proto = { key: ProtoKey; name: string; url: string; blurb: string; category: string };

export const PROTOTYPES: Proto[] = [
  { key: "business", name: "Business", url: "https://trinity-business-demo.vercel.app", blurb: "Clinics, firms, builders and home services", category: "Business Website" },
  { key: "ecommerce", name: "E-Commerce", url: "https://trinity-ecommerce-demo.vercel.app", blurb: "Online stores with cart and checkout", category: "E-Commerce Website" },
  { key: "booking", name: "Booking", url: "https://trinity-booking-demo.vercel.app", blurb: "Salons, doctors, turfs and stays", category: "Booking / Appointment Website" },
  { key: "webapp", name: "Custom Web App", url: "https://trinity-webapp-demo.vercel.app", blurb: "Dashboards, CRMs and portals", category: "Other / Custom Website" },
  { key: "restaurant", name: "Restaurant", url: "https://trinity-restaurant-demo.vercel.app", blurb: "Menus, orders and table booking", category: "Restaurant Website" },
  { key: "shop", name: "Shop", url: "https://trinity-shop-demo.vercel.app", blurb: "Local stores with WhatsApp orders", category: "Shop / Local Store Website" },
  { key: "educational", name: "Educational", url: "https://trinity-educational-demo.vercel.app", blurb: "Schools, coaching and online courses", category: "Educational Website" },
  { key: "agency", name: "Agency", url: "https://trinity-agency-demo.vercel.app", blurb: "Agencies and studios with case studies", category: "Agency Website" },
  { key: "portfolio", name: "Portfolio", url: "https://trinity-portfolio-demo.vercel.app", blurb: "Personal portfolios and resumes", category: "Personal Portfolio" },
  { key: "blog", name: "Blog", url: "https://trinity-blog-demo.vercel.app", blurb: "Recipes, travel, tech and news", category: "Blog / Content Website" },
  { key: "landing", name: "Landing Page", url: "https://trinity-landing-demo.vercel.app", blurb: "One page that turns visitors into leads", category: "Landing Page" },
  { key: "invitation", name: "Invitation", url: "https://trinity-invitation-demo.vercel.app", blurb: "Weddings, birthdays and events", category: "Event / Wedding Invitation" },
  { key: "gallery", name: "Gallery", url: "https://trinity-gallery-demo.vercel.app", blurb: "Photographers and studios", category: "Photography Gallery" },
  { key: "quiz", name: "Quiz", url: "https://trinity-quiz-demo.vercel.app", blurb: "Timed quizzes with scores", category: "Quiz App" },
  { key: "survey", name: "Survey", url: "https://trinity-survey-demo.vercel.app", blurb: "Feedback forms with live results", category: "Feedback / Survey Form" },
];

export const protoByKey = (k: ProtoKey) => PROTOTYPES.find((p) => p.key === k)!;
