import { describe, it, expect } from "vitest";
import { guardSQL } from "./sqlGuard";
import { data } from "./data";
describe("SQL guard", () => {
  for (const q of data.ask)
    it("accepts library " + q.id, () =>
      expect(guardSQL(q.sql)).toContain("LIMIT 500"),
    );
  for (const sql of [
    "DELETE FROM v_groups",
    "SELECT * FROM v_groups; DROP TABLE v_groups",
    "SELECT * FROM read_parquet('x')",
    "ATTACH 'x' AS a",
    "COPY v_groups TO 'x'",
    "SELECT * FROM v_groups LIMIT 501",
    "SELECT * FROM v_groups LIMIT -1",
    "SELECT * FROM v_groups LIMIT ALL",
    "SELECT * FROM information_schema.tables",
    "SELECT * FROM v_groups -- comment",
    "SELECT * FROM v_groups /* comment */",
    "SELECT * FROM unknown",
    "SELECT * FROM v_groups, evil",
    "SELECT * FROM v_groups JOIN evil ON true",
    "WITH x AS (SELECT * FROM evil) SELECT * FROM x",
    "SELECT * FROM v_groups UNION SELECT * FROM evil",
    "SELECT * FROM v_groups WHERE pos = 'https://evil.com'",
    "SELECT mystery(name) FROM v_groups",
    "SELECT * FROM v_groups()",
    "SELECT * FROM v_groups.foo",
    'SELECT * FROM "evil"',
    "SELECT * FROM query_table('v_groups')",
  ])
    it("rejects " + sql, () => expect(() => guardSQL(sql)).toThrow());
  it("accepts a safe CTE", () =>
    expect(
      guardSQL(
        "WITH shortlist AS (SELECT name FROM v_groups) SELECT * FROM shortlist",
      ),
    ).toContain("shortlist"));
  it("accepts explicit joins", () =>
    expect(
      guardSQL(
        "SELECT g.name FROM v_groups g JOIN v_cities c ON g.city = c.name LIMIT 10",
      ),
    ).toContain("JOIN"));
});
