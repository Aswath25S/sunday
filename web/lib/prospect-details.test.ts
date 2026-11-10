import { describe, expect, it } from "vitest";
import { data, type Group } from "./data";
import { distinctLocations, operationDetails, scoreRows, profileIntroduction } from "./prospect-details";

const group = (overrides: Partial<Group> = {}): Group => ({ ...data.groups[0], ...overrides });

describe("profile evidence presentation", () => {
  it("describes the recorded vendor without turning crawler fragments into prose", () => {
    const signal = { type: "reservations", value: "sevenrooms", url: "https://example.org/book", snippet: "https://fonts.gstatic.com widget.min.js c-4910-elm-street", confidence: .9 };
    const card = operationDetails(group({ signals: [signal] })).find(card => card.title === "Reservations")!;
    expect(card.value).toBe("SevenRooms");
    expect(card.description).toContain("link or reference to SevenRooms");
    expect(card.description).not.toMatch(/fonts|widget|min\.js/);
    expect(card.sources).toEqual([signal.url]);
    expect(signal.snippet).toContain("fonts.gstatic");
  });
  it("keeps separate locations sharing a brand while hiding exact repeated records", () => {
    const a = { id: "a", name: "Shared Brand", website: "https://example.org", city_id: "nyc", lat: 40.7, lng: -74 };
    const b = { ...a, id: "b", lat: 40.8 };
    const input = group({ venue_rows: [a, { ...a }, { ...a, id: "same-position" }, b] });
    expect(distinctLocations(input)).toEqual([a, b]);
    expect(input.venue_rows).toHaveLength(4);
  });
  it("shows weighted recorded factors and leaves missing factors unknown", () => {
    const rows = scoreRows(group({ fit_components: { venues: 90 } }), { venues: .3, pos: .3 }, "fit");
    expect(rows[0].points).toBe(27);
    expect(rows[1].value).toBeNull();
    expect(rows[1].points).toBeNull();
  });
});

it("describes each group from its recorded footprint and signals", () => {
  const a=profileIntroduction(group({name:"Group A",venues:6,cities:["New York"],pos:"toast",private_dining:true,total:95.2,qualified:true}));
  const b=profileIntroduction(group({name:"Group B",venues:1,cities:["Miami"],pos:null,private_dining:false,loyalty:null,reservations:null,total:20,qualified:false}));
  expect(a).toContain("6 observed restaurant records in New York");
  expect(a).toContain("Toast");
  expect(b).toContain("point-of-sale provider has not been identified");
  expect(b).not.toContain("Toast");
  expect(a).not.toBe(b);
});
