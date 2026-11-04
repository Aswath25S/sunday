"use client";
import { useEffect, useRef, useState } from "react";
import { Group, data } from "@/lib/data";
import "maplibre-gl/dist/maplibre-gl.css";
export default function VenueMap({ groups }: { groups: Group[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let cleanup = () => {};
    let disposed = false;
    import("maplibre-gl").then(({ default: maplibre }) => {
      if (!ref.current || disposed) return;
      try {
        const map = new maplibre.Map({
          container: ref.current,
          style: "https://tiles.openfreemap.org/styles/positron",
          center: [-96.8, 36],
          zoom: 3,
          attributionControl: { compact: true },
        });
        map.addControl(new maplibre.NavigationControl(), "top-right");
        let errors = 0;
        map.on("error", () => {
          if (++errors > 3)
            setError(
              "Map tiles are unavailable. The ranked list and evidence remain available.",
            );
        });
        map.on("load", () => {
          if (groups.length) {
            const bounds = new maplibre.LngLatBounds();
            for (const g of groups) {
              if (!Number.isFinite(g.lat) || !Number.isFinite(g.lng)) continue;
              const el = document.createElement("button");
              el.className = "map-marker";
              el.setAttribute("aria-label", g.name);
              const content = document.createElement("div");
              const link = document.createElement("a");
              link.href = "/prospects/" + g.slug + "/";
              link.textContent = g.name;
              link.style.cssText = "font-weight:600;color:#a9008b";
              content.append(link);
              const p = document.createElement("p");
              p.textContent = `${g.city} · score ${g.total ?? "—"}${data._mock ? " · illustrative location" : ""}`;
              content.append(p);
              new maplibre.Marker({ element: el })
                .setLngLat([g.lng, g.lat])
                .setPopup(
                  new maplibre.Popup({ offset: 12 }).setDOMContent(content),
                )
                .addTo(map);
              bounds.extend([g.lng, g.lat]);
            }
            if (!bounds.isEmpty())
              map.fitBounds(bounds, { padding: 65, maxZoom: 12 });
          }
        });
        cleanup = () => map.remove();
      } catch {
        setError(
          "This browser cannot display the map. Use the ranked list to explore groups.",
        );
      }
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, [groups]);
  return (
    <div className="map-panel">
      <div className="map-label">
        {data._mock
          ? "Illustrative locations · not real venues"
          : "Venues in the snapshot"}{" "}
        · OpenFreeMap / © OpenStreetMap contributors
      </div>
      <div ref={ref} style={{ height: "100%", width: "100%" }} />
      {error && (
        <div
          className="map-label"
          style={{ top: "auto", bottom: 35, right: 15 }}
          role="status"
        >
          {error}
        </div>
      )}
    </div>
  );
}
