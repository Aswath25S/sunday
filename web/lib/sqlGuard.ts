export const VIEWS = [
  "v_groups",
  "v_cities",
  "v_venues",
  "v_signals_by_group",
  "v_competitor_events",
  "v_competitors",
  "v_entrants",
];
const forbidden =
  /\b(attach|copy|install|load|pragma|create|insert|update|delete|drop|export|call|set|read_csv\w*|read_json\w*|read_parquet|httpfs|http|https|sqlite_scan|postgres_scan|glob|query|query_table|duckdb_secrets|information_schema)\b/i;
const functions = new Set([
  "count",
  "sum",
  "avg",
  "min",
  "max",
  "round",
  "coalesce",
  "nullif",
  "lower",
  "upper",
  "trim",
  "length",
  "abs",
  "ceil",
  "floor",
  "cast",
  "try_cast",
  "strftime",
  "date_diff",
  "date_trunc",
  "extract",
  "in",
  "filter",
  "over",
  "as",
  "exists",
  "values",
  "partition",
]);
/** A deliberately small SQL subset, backed by a separate external-access-disabled DB. */
export function guardSQL(input: string): string {
  const sql = input.trim().replace(/;\s*$/, "");
  if (!sql || sql.length > 12000)
    throw new Error("Enter one query, up to 12,000 characters.");
  if (/;|--|\/\*|\*\/|\\|\$/.test(sql))
    throw new Error("Use one statement without comments or escape sequences.");
  if (forbidden.test(sql))
    throw new Error("Only read-only queries on the bundled views are allowed.");
  if (!/^(select|with)\b/i.test(sql))
    throw new Error("Start your query with SELECT or WITH.");
  // Mask values; quoted identifiers are limited to simple SQL identifiers.
  let clean = sql.replace(/'(?:''|[^'])*'/g, "''");
  if ((clean.match(/'/g) || []).length % 2) throw new Error("Unclosed string.");
  clean = clean.replace(/"([a-zA-Z_][a-zA-Z0-9_]*)"/g, "$1");
  if (/["`\[\]{}:]/.test(clean))
    throw new Error("Use simple column names and bundled views.");
  const tokens =
    clean.match(
      /[a-zA-Z_][\w]*|\d+(?:\.\d+)?|<>|!=|<=|>=|[(),.*+\-/=<>%']|\s+/g,
    ) || [];
  if (tokens.join("") !== clean) throw new Error("Unsupported SQL character.");
  const t = tokens.filter((x) => !/^\s+$/.test(x) && x !== "'");
  const ctes = new Set(
    Array.from(clean.matchAll(/(?:\bwith|,)\s*([a-z_]\w*)\s+as\s*\(/gi), (m) =>
      m[1].toLowerCase(),
    ),
  );
  let depth = 0;
  const fromDepth = new Set<number>();
  for (let i = 0; i < t.length; i++) {
    const word = t[i].toLowerCase();
    if (word === "(") {
      depth++;
      continue;
    }
    if (word === ")") {
      fromDepth.delete(depth);
      depth--;
      if (depth < 0) throw new Error("Unbalanced parentheses.");
      continue;
    }
    if (
      [
        "where",
        "group",
        "order",
        "having",
        "limit",
        "union",
        "except",
        "intersect",
        "qualify",
      ].includes(word)
    )
      fromDepth.delete(depth);
    if (word === "," && fromDepth.has(depth))
      throw new Error("Use explicit JOIN instead of comma-separated tables.");
    if (["from", "join"].includes(word)) {
      const next = t[i + 1]?.toLowerCase();
      fromDepth.add(depth);
      if (next === "(") continue;
      if (!next || (!VIEWS.includes(next) && !ctes.has(next)))
        throw new Error("Query only the bundled views listed in the schema.");
      if (t[i + 2] === "(" || t[i + 2] === ".")
        throw new Error("Table functions and attached schemas are disabled.");
    }
    if (
      t[i + 1] === "(" &&
      /^[a-z_]/i.test(t[i]) &&
      !functions.has(word) &&
      !ctes.has(word) &&
      ![
        "select",
        "from",
        "where",
        "and",
        "or",
        "not",
        "having",
        "with",
      ].includes(word)
    )
      throw new Error("Unsupported function: " + word);
    if (word === "limit") {
      const n = t[i + 1];
      if (!/^\d+$/.test(n || "") || Number(n) > 500)
        throw new Error("LIMIT must be an integer from 0 to 500.");
    }
  }
  if (depth !== 0) throw new Error("Unbalanced parentheses.");
  if (!/\bfrom\b/i.test(clean))
    throw new Error("Select from at least one bundled view.");
  return `SELECT * FROM (${sql}) AS radar_query LIMIT 500`;
}
