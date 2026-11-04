import raw from "@/public/data/client.json";
export type Signal = {
  type: string;
  value: string;
  url: string | null;
  snippet: string;
  confidence: number;
};
export type Group = {
  id: string;
  slug: string;
  name: string;
  city: string;
  cities: string[];
  venues: number;
  pos: string | null;
  price_band: string | null;
  private_dining: boolean;
  loyalty: string | null;
  reservations: string | null;
  competitor: string | null;
  customer_status: string;
  fit: number | null;
  opportunity: number | null;
  total: number | null;
  qualified: boolean;
  est_arr: number;
  case_study: string | null;
  proof_reasons: string[];
  method: string;
  signals: Signal[];
  lat: number;
  lng: number;
  competition_mult?: number;
  proof_bonus?: number;
  fit_components?: Record<string, number>;
  opportunity_components?: Record<string, number>;
  venue_rows?: {
    id: string;
    name: string;
    website: string;
    lat: number;
    lng: number;
  }[];
  outreach?: {
    guard_passed: boolean;
    email_subject: string;
    email_body: string;
    proof_line: string;
    call_opener: string;
    why_now: { point: string; evidence: string[] }[];
  };
  customer_match?: { reason: string; url?: string };
};
export type City = {
  id: string;
  name: string;
  state: string;
  status: string;
  qualified_groups: number;
  groups: number;
  venues_total: number;
  scanned: number | null;
  est_arr: number;
  market_full_service_establishments: number | null;
  added_reason?: string;
};
export type Competitor = {
  id: string;
  slug: string;
  name: string;
  category: string;
  website: string;
  initial: string;
  markets: string[];
  description: string;
  verified: boolean;
  status: string;
};
export type Event = {
  id: string;
  competitor_id: string;
  event_date: string;
  title: string;
  event_type: string;
  importance: number;
  summary: string | null;
  url: string | null;
  publisher: string;
  so_what: string;
};
export type Case = {
  id: string;
  name: string;
  city: string;
  fact: string;
  url: string;
  verified: boolean;
};
export type Question = {
  id: string;
  topic: string;
  question: string;
  sql: string;
  explanation: string;
  result_rows: Record<string, unknown>[];
  generator: string;
};
export type ComputedDigest = {
  period_type: string;
  start_date: string;
  end_date: string;
  headline: string;
  top_moves: { text: string; event_ids: string[] }[];
  trends: { text: string; event_ids: string[] }[];
  so_what_for_sunday: { text: string; event_ids: string[] }[];
  generation: string;
};
export type Snapshot = {
  collection?: {domains_attempted:number;domains_fetched:number;venues_with_website:number;venues_fetched:number};
  findings?: { title: string; text: string; sql: string; href: string; link: string }[];
  digests?: ComputedDigest[];
  _mock: boolean;
  as_of: string;
  groups: Group[];
  cities: City[];
  competitors: Competitor[];
  events: Event[];
  cases: Case[];
  entrants: {
    id: string;
    name: string;
    website: string;
    what_they_do: string;
  }[];
  excluded: Group[];
  scoring: {
    fit: Record<string, number>;
    opportunity: Record<string, number>;
    threshold: number;
    blend: { fit: number; opportunity: number };
    competition_multiplier: number;
    proof_bonus: number;
  };
  eval: unknown;
  backtest: { n_customers: number; median_percentile: number; share_top_quartile: number; target_met: boolean } | null;
  watch?: Record<string, { website_verified: boolean; jobs: { title: string; url: string }[]; history_status: string }>;
  spend_usd: number;
  queries: Record<string, { sql: string; rows: Record<string, unknown>[] }>;
  schema: Record<string, string>;
  ask: Question[];
};
export const data = raw as unknown as Snapshot;
export const money = (n: number | null | undefined) =>
  n == null
    ? "—"
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
        notation: n >= 100000 ? "compact" : "standard",
      }).format(n);
export const label = (s: string | null | undefined) =>
  !s
    ? "—"
    : {
        ncr_aloha: "NCR Aloha",
        pos_platform: "POS platform",
        partner_and_rival: "Partner & rival",
        pat_specialist: "Pay-at-table specialist",
        toast: "Toast",
        clover: "Clover",
        lightspeed: "Lightspeed",
        square: "Square",
        thanx: "Thanx",
        paytronix: "Paytronix",
        como: "Como",
        leat: "Leat",
        resy: "Resy",
        opentable: "OpenTable",
        meandu: "me&u",
      }[s] || s.replaceAll("_", " ");
export const dateLabel = (s: string) =>
  new Date(s + "T12:00:00").toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
