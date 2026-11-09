"use client";
import { Select } from "./select";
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
import { data, money, label } from "@/lib/data";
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
    })) {
      if (
        v &&
        v !== "all" &&
        !(k === "min" && v === "1") &&
        !(k === "view" && v === "list")
      )
        p.set(k, v);
    }
    history.replaceState(null, "", location.pathname + (p.size ? "?" + p : ""));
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
  ]);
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
            : "Compare restaurant groups ranked by how well their needs match sunday’s payment tools. Filter by city, number of restaurants, or software provider, then open a group to review its score, sources, and any available email draft."
        }
      />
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
                  Venues in scope <b>{c.venues_total}</b>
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
          {filtered.length} groups ·{" "}
          {filtered.filter((g) => g.qualified).length} qualified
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
        <div className="table-card">
          <GroupTable groups={filtered} />
        </div>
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
        <a href="/method/" className="source-link">
          See the method <ArrowUpRight size={12} />
        </a>
      </div>
    </div>
  );
}
