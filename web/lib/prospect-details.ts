import { type Group, label } from "./data";

const vendors: Record<string, string> = { sevenrooms: "SevenRooms", tock: "Tock", yelp_res: "Yelp Reservations", micros: "Oracle MICROS", ncr_aloha: "NCR Aloha", upserve: "Upserve", spoton: "SpotOn", bento: "BentoBox" };
export const vendorName = (value: string | null | undefined) => value ? vendors[value.toLowerCase()] || label(value) : "Not detected";

/** Describe the structured detection; never present crawler fragments as edited quotes. */
export function operationDetails(group: Group) {
  const definitions = [
    { types: ["pos"], title: "Point of sale", vendor: true },
    { types: ["reservations"], title: "Reservations", vendor: true },
    { types: ["private_dining", "large_party"], title: "Private dining and large parties" },
    { types: ["loyalty"], title: "Loyalty program", vendor: true },
    { types: ["locations_page"], title: "Locations" },
    { types: ["pay_at_table"], title: "Other pay-at-table", vendor: true },
    { types: ["events"], title: "Events and group service" },
    { types: ["brunch", "bar_program"], title: "Brunch and bar service" },
  ];
  return definitions.map(item => {
    const signals = group.signals.filter(signal => item.types.includes(signal.type));
    const values = [...new Set(signals.map(signal => vendorName(signal.value)))];
    const sources = [...new Set(signals.map(signal => signal.url).filter((url): url is string => !!url))];
    let description = "No supporting website signal was recorded in this snapshot. This does not establish that the service is absent.";
    if (signals.length) {
      description = item.vendor
        ? `The collected website evidence contains a link or reference to ${values.join(" and ")}. This suggests a vendor relationship; it does not confirm an installation at every restaurant.`
        : item.types[0] === "locations_page"
          ? "A locations page was detected on the group’s website. The map records listed below come from the collected place data, not a verified count of the group’s entire estate."
          : item.types[0] === "private_dining"
            ? "The website contains wording associated with private dining or large-party service. Availability and capacity have not been independently checked."
            : item.types[0] === "events"
              ? "The website contains wording associated with events or group service. The type and availability of that service still need checking."
              : "The website contains wording associated with brunch or a bar program. It does not establish the menu or opening hours at each location.";
    }
    return { title: item.title, value: signals.length ? (item.vendor ? values.join(" · ") : "Signal detected") : "Not detected", description, sources };
  });
}

export function distinctLocations(group: Group) {
  const seenIds = new Set<string>();
  const seenRecords = new Set<string>();
  return (group.venue_rows || []).filter(venue => {
    const key = [venue.name.trim().toLowerCase(), venue.city_id, venue.lat, venue.lng, venue.website].join("|");
    if ((venue.id && seenIds.has(venue.id)) || seenRecords.has(key)) return false;
    if (venue.id) seenIds.add(venue.id);
    seenRecords.add(key);
    return true;
  });
}

export function scoreFeatureName(key: string) {
  const names: Record<string, string> = { venues: "Restaurant footprint", price: "Price level", sit_down: "Full-service format", pos: "Point-of-sale compatibility", private_dining: "Private dining and group service", loyalty: "Loyalty compatibility", reservations: "Reservations", service: "Brunch or bar service", multi_city: "Presence across cities" };
  return names[key] || label(key);
}

export function scoreRows(group: Group, weights: Record<string, number>, kind: "fit" | "opportunity") {
  const components = kind === "fit" ? group.fit_components : group.opportunity_components;
  const observations: Record<string, string> = {
    venues: `${group.venues} observed restaurant records`,
    price: group.price_band ? `Price band ${group.price_band}` : "Price unknown; the model uses its neutral default",
    sit_down: "Share classified as full-service by the collection rules; not independently validated",
    pos: group.pos ? `${vendorName(group.pos)} detected` : "Vendor unknown; the model uses its unknown-vendor default",
    private_dining: "Private dining, large-party, or event wording contributes when detected",
    loyalty: group.loyalty ? `${vendorName(group.loyalty)} detected` : "No loyalty vendor recorded",
    reservations: group.reservations ? `${vendorName(group.reservations)} detected` : "No reservations vendor recorded",
    service: "Brunch or bar-program wording contributes when detected",
    multi_city: `${group.cities.length} ${group.cities.length === 1 ? "city" : "cities"} in the collected records`,
  };

  return Object.entries(weights).map(([key, weight]) => {
    const value = components?.[key];
    return { key, title: scoreFeatureName(key), observation: observations[key] || "See the recorded evidence", weight, value: value ?? null, points: value == null ? null : Math.round(value * weight * 100) / 100 };
  });
}

/** Group-specific copy comes only from recorded fields; no inferred sales claims. */
export function profileIntroduction(group: Group): string {
  const footprint = `${group.venues} observed restaurant ${group.venues === 1 ? "record" : "records"} in ${group.cities.join(", ")}`;
  const software = group.pos ? `${vendorName(group.pos)} appears in its website evidence` : "Its point-of-sale provider has not been identified";
  const services = [group.private_dining ? "private dining" : null, group.loyalty ? `${vendorName(group.loyalty)} loyalty` : null, group.reservations ? `${vendorName(group.reservations)} reservations` : null].filter(Boolean);
  const detail = services.length ? `Recorded service signals include ${services.join(", ")}` : "No private-dining, loyalty, or reservation signals are recorded";
  const rank = group.total == null ? "A complete score is not available." : `Its ${group.total}-point score places it ${group.qualified ? "at or above" : "below"} the qualification threshold.`;
  return `${group.name} has ${footprint}. ${software}. ${detail}. ${rank} These are collected signals, not independently confirmed installations or sales intent.`;
}
