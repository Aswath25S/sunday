"use client";
import { Select } from "./select";
import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  Search,
  Check,
  MapPin,
  List,
  Map as MapIcon,
  ArrowUpRight,
  SlidersHorizontal,
} from "lucide-react";
import { data, countLabel, money, label } from "@/lib/data";
import { GroupTable, PageHeading } from "./ui";
const VenueMap = dynamic(() => import("./map"), {
  ssr: false,
  loading: () => <div className="map-panel map-loading">Loading map…</div>,
});
export default function Prospects() {
  const [city, setCity] = useState("all");
  const [search, setSearch] = useState("");
  const [pos, setPos] = useState("all");
  const [min, setMin] = useState("1");
  const [price, setPrice] = useState("all");
  const [privateDining, setPrivate] = useState(false);
  const [loyalty, setLoyalty] = useState(false);
  const [competition, setCompetition] = useState("all");
  const [view, setView] = useState("list");
  const [loaded, setLoaded] = useState(false);
  const [page, setPage] = useState({ key: "", limit: 25 });
  const filterKey = JSON.stringify([city, search, pos, min, price, privateDining, loyalty, competition]);
  // Reset the batch before committing rows whenever the filter identity changes.
  if (page.key !== filterKey) setPage({ key: filterKey, limit: 25 });
  const visibleLimit = page.key === filterKey ? page.limit : 25;
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    setCity(p.get("city") || "all");
    setSearch(p.get("q") || "");
    setPos(p.get("pos") || "all");
    setMin(p.get("min") || "1");
    setPrice(p.get("price") || "all");
    setPrivate(p.get("private") === "1");
    setLoyalty(p.get("loyalty") === "1");
    setCompetition(p.get("competition") || "all");
    setView(p.get("view") === "map" ? "map" : "list");
    const savedKey = JSON.stringify([p.get("city") || "all", p.get("q") || "", p.get("pos") || "all", p.get("min") || "1", p.get("price") || "all", p.get("private") === "1", p.get("loyalty") === "1", p.get("competition") || "all"]);
    const requested = Number(p.get("shown") || 25);
    setPage({ key: savedKey, limit: Number.isFinite(requested) ? Math.max(25, Math.min(data.groups.length, Math.floor(requested))) : 25 });
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({
      city,
      q: search,
      pos,
      min,
      price,
      private: privateDining ? "1" : "",
      loyalty: loyalty ? "1" : "",
      competition,
      view,
      shown: visibleLimit > 25 ? String(visibleLimit) : "",
    })) {
      if (
        v &&
        v !== "all" &&
        !(k === "min" && v === "1") &&
        !(k === "view" && v === "list")
      )
        p.set(k, v);
    }
    history.replaceState(history.state, "", location.pathname + (p.size ? "?" + p : ""));
  }, [
    city,
    search,
    pos,
    min,
    price,
    privateDining,
    loyalty,
    competition,
    view,
    loaded,
    visibleLimit,
  ]);
  useEffect(() => {
    if (!loaded || typeof history.state?.radarProspectScroll !== "number") return;
    const top = history.state.radarProspectScroll;
    const frame = requestAnimationFrame(() => window.scrollTo({ top, behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, [loaded]);
  const filtered = useMemo(
    () =>
      data.groups.filter(
        (g) =>
          (city === "all" ||
            g.cities.includes(
              data.cities.find((c) => c.id === city)?.name || city,
            )) &&
          g.name.toLowerCase().includes(search.toLowerCase()) &&
          (pos === "all" ||
            (pos === "integrated"
              ? [
                  "toast",
                  "clover",
                  "lightspeed",
                  "ncr_aloha",
                  "micros",
                ].includes(g.pos || "")
              : g.pos === pos)) &&
          g.venues >= Number(min) &&
          (price === "all" || g.price_band === price) &&
          (!privateDining || g.private_dining) &&
          (!loyalty || !!g.loyalty) &&
          (competition === "all" ||
            (competition === "yes" ? !!g.competitor : !g.competitor)),
      ),
    [city, search, pos, min, price, privateDining, loyalty, competition],
  );
  function reset() {
    setPage({ key: filterKey, limit: 25 });
    setCity("all");
    setSearch("");
    setPos("all");
    setMin("1");
    setPrice("all");
    setPrivate(false);
    setLoyalty(false);
    setCompetition("all");
  }
  return (
    <div className="container page-body">
      <PageHeading
        eyebrow="RESTAURANT PROSPECTS"
        title="Restaurant groups to contact"
        description={
          data._mock
            ? "Explore fictional restaurant groups to try the filters, scores, and profile pages in this preview."
            : "Compare restaurant groups ranked by how well their needs match sunday’s payment tools. Filter by city, number of restaurants, or software provider, then open a group to review its score and supporting sources."
        }
      />
      <section className="prospect-explainer" aria-labelledby="prospect-method-heading">
        <h2 id="prospect-method-heading">How this prospect list is built</h2>
        <p>Public restaurant records are grouped by shared websites and business names across the four active cities. Website evidence then helps identify which groups could benefit from sunday.</p>
        <div className="prospect-method-grid">
          <div><h3>1. Check customer status</h3><p>Groups with a known sunday customer signal are excluded. “No signal found” means no match was detected in the collected evidence, not confirmed non-customer status.</p></div>
          <div><h3>2. Score fit and opportunity</h3><p>The score combines operational fit (60%) with sales opportunity (40%). Restaurant count, price level, point-of-sale compatibility, private dining, loyalty, and reservations contribute to the ranking.</p></div>
          <div><h3>3. Identify groups worth a sales conversation</h3><p>Other pay-at-table providers reduce the score; local customer proof can add a bonus. Groups scoring at least {data.scoring.threshold} qualify. Profiles expose the calculation and sources; these are research priorities, not verified sales leads.</p></div>
        </div>
        <Link className="source-link" href="/method/">Full methodology and coverage <ArrowUpRight size={14} /></Link>
      </section>
      <div className="city-grid" id="city-cards">
        {data.cities
          .filter((c) => c.status === "active")
          .map((c) => (
            <button
              disabled={!loaded}
              className={"city-card " + (city === c.id ? "selected" : "")}
              key={c.id}
              onClick={() => setCity(city === c.id ? "all" : c.id)}
            >
              <div className="city-card-top">
                {c.name}
                <MapPin size={15} />
              </div>
              <div className="city-card-main">
                <b>{c.qualified_groups}</b>
                <small>qualified groups</small>
              </div>
              <div className="city-card-details">
                <span>
                  Subscription opportunity <b>{money(c.est_arr)}</b>
                </span>
                <span>
                  Venues in scope <b>{countLabel(c.venues_total)}</b>
                </span>
                <span>
                  Sit-down restaurants across the metro area{" "}
                  <b>{c.market_full_service_establishments?.toLocaleString("en-US") ?? "—"}</b>
                </span>
              </div>
            </button>
          ))}
      </div>
      <p className="market-count-note muted">Metro-area counts come from the 2023 US Census and cover the city and surrounding communities. They count sit-down restaurant establishments across that wider area, not just the locations sampled here.</p>
      <div className="page-toolbar">
        <div className="eyebrow">FIND YOUR NEXT GROUP</div>
      </div>
      <div className="filters">
        <div className="search-box">
          <Search size={15} />
          <input
              disabled={!loaded}
            aria-label="Search restaurant groups"
            placeholder="Search restaurant groups…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
              disabled={!loaded}
          aria-label="City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        >
          <option value="all">All cities</option>
          {data.cities
            .filter((c) => c.status === "active")
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
        </Select>
        <Select
              disabled={!loaded}
          aria-label="POS vendor"
          value={pos}
          onChange={(e) => setPos(e.target.value)}
        >
          <option value="all">Any POS</option>
          <option value="integrated">Integrated POS</option>
          {["toast", "clover", "lightspeed", "ncr_aloha", "square"].map((p) => (
            <option key={p} value={p}>
              {label(p)}
            </option>
          ))}
        </Select>
        <Select
              disabled={!loaded}
          aria-label="Minimum venues"
          value={min}
          onChange={(e) => setMin(e.target.value)}
        >
          {[1, 2, 4, 6, 10].map((n) => (
            <option key={n} value={n}>
              {n}+ venues
            </option>
          ))}
        </Select>
        <Select
              disabled={!loaded}
          aria-label="Price band"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        >
          <option value="all">Any price</option>
          {["$", "$$", "$$$", "$$$$"].map((p) => (
            <option key={p}>{p}</option>
          ))}
        </Select>
        <Select
              disabled={!loaded}
          aria-label="Existing competition"
          value={competition}
          onChange={(e) => setCompetition(e.target.value)}
        >
          <option value="all">Any competition</option>
          <option value="yes">Other pay-at-table</option>
          <option value="no">No competitor signal</option>
        </Select>
      </div>
      <fieldset className="filter-checkboxes">
        <legend className="sr-only">Website signals to include</legend>
        <label className="filter-toggle">
          <input
              disabled={!loaded}
            type="checkbox"
            checked={privateDining}
            onChange={(e) => setPrivate(e.target.checked)}
          />
          <Check className="filter-check" size={16} aria-hidden="true" />
          Private dining
        </label>
        <label className="filter-toggle">
          <input
              disabled={!loaded}
            type="checkbox"
            checked={loyalty}
            onChange={(e) => setLoyalty(e.target.checked)}
          />
          <Check className="filter-check" size={16} aria-hidden="true" />
          Loyalty
        </label>
      </fieldset>
      <div className="filter-count">
        <span>
          {countLabel(filtered.length)} groups ·{" "}
          {countLabel(filtered.filter((g) => g.qualified).length)} qualified
        </span>
        <button className="text-button" onClick={reset}>
          Reset filters
        </button>
        <div className="view-toggle">
          <button
            className={view === "list" ? "selected" : ""}
            onClick={() => setView("list")}
          >
            <List size={14} />
            List
          </button>
          <button
            className={view === "map" ? "selected" : ""}
            onClick={() => setView("map")}
          >
            <MapIcon size={14} />
            Map
          </button>
        </div>
      </div>
      {view === "map" ? (
        <VenueMap groups={filtered} />
      ) : (
        <>
        <div className="table-card" onClickCapture={event => {
          if ((event.target as Element).closest(".prospect-row a")) history.replaceState({ ...history.state, radarProspectScroll: window.scrollY }, "", location.href);
        }}>
          <GroupTable groups={filtered.slice(0, visibleLimit)} />
        </div>
        {filtered.length > 0 && <div className="list-loading" aria-label="Prospect list navigation">
          <p role="status">Showing {Math.min(visibleLimit, filtered.length).toLocaleString("en-US")} of {filtered.length.toLocaleString("en-US")} groups</p>
          {visibleLimit < filtered.length && <div className="list-loading-actions">
            <button className="button small" onClick={() => setPage({ key: filterKey, limit: visibleLimit + 25 })}>Load 25 more</button>
            {visibleLimit > 25 && <button className="button small outline" onClick={() => setPage({ key: filterKey, limit: filtered.length })}>Load all {filtered.length.toLocaleString("en-US")} groups</button>}
          </div>}
        </div>}
        </>
      )}
      <p className="table-note">
        Subscription at list price; excludes payment revenue. Scores reflect
        website evidence, not a confirmed sales opportunity.
      </p>
      <details className="details-note">
        <summary>Unscored groups · no website evidence</summary>
        <p>
          Groups without websites are kept in market counts and excluded from
          ranking.{" "}
          {data._mock
            ? "This preview does not include unscored venue records."
            : "See the source snapshot for coverage."}
        </p>
      </details>
      <div className="inline-note">
        <b>Chicago is the reference market.</b> It is used to check what a
        sunday customer looks like, rather than added to the sales shortlist.{" "}
        <Link href="/method/" className="source-link">
          See the method <ArrowUpRight size={12} />
        </Link>
      </div>
    </div>
  );
}
