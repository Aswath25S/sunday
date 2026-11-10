"use client";
import { useState, useEffect } from "react";
import { Search, Play, Code2, Database } from "lucide-react";
import { data, Question } from "@/lib/data";
import { PageHeading, Empty, CopyButton, Pill } from "./ui";
export default function Ask() {
  const [selected, setSelected] = useState(data.ask[0]);
  const [search, setSearch] = useState("");
  const [sql, setSQL] = useState(selected.sql);
  const [rows, setRows] = useState<Record<string, unknown>[]>(
    selected.result_rows,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState(
    "Precomputed answer · exported by the local pipeline",
  );
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("query");
    if (q && data.queries[q]) {
      setSQL(data.queries[q].sql);
      setRows(data.queries[q].rows);
      setStatus("Shared pipeline query: " + q);
    }
  }, []);
  function choose(q: Question) {
    setSelected(q);
    setSQL(q.sql);
    setRows(q.result_rows);
    setError("");
    setStatus("Precomputed answer · exported by the local pipeline");
    history.replaceState(null, "", location.pathname + "?question=" + q.id);
  }
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("question");
    const q = data.ask.find((q) => q.id === id);
    if (q) choose(q);
  }, []);
  async function run() {
    setError("");
    setBusy(true);
    setStatus("Loading the local SQL engine and snapshot…");
    const start = performance.now();
    try {
      const { runSQL } = await import("@/lib/duckdb");
      const result = await runSQL(sql);
      setRows(result);
      setStatus(
        `${result.length} rows · ${Math.round(performance.now() - start)} ms · ran entirely in your browser`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Query failed.");
      setStatus("The query did not complete.");
    } finally {
      setBusy(false);
    }
  }
  const filtered = data.ask.filter((q) =>
    (q.question + " " + q.topic).toLowerCase().includes(search.toLowerCase()),
  );
  const topics = Array.from(new Set(filtered.map((q) => q.topic)));
  const cols = rows[0] ? Object.keys(rows[0]) : [];
  const numericCols = new Set(cols.filter(column => rows.some(row => typeof row[column] === "number" || typeof row[column] === "bigint")));
  return (
    <div className="container page-body">
      <PageHeading
        eyebrow="ASK THE DATA"
        title="Ask questions about the data"
        description="Explore prepared questions or write your own SQL query about restaurant groups, competitors, and data coverage. Queries run in your browser against the collected snapshot, with no live AI or external data access."
      />
      <div className="ask-layout">
        <aside className="question-library" id="question-library">
          <div className="search-box">
            <Search size={14} />
            <input
              placeholder="Find a question…"
              aria-label="Search questions"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {topics.map((topic) => (
            <div key={topic}>
              <div className="eyebrow">{topic}</div>
              {filtered
                .filter((q) => q.topic === topic)
                .map((q) => (
                  <button
                    className={
                      "question-chip " +
                      (q.id === selected.id ? "selected" : "")
                    }
                    key={q.id}
                    onClick={() => choose(q)}
                  >
                    {q.question}
                  </button>
                ))}
            </div>
          ))}
          {!filtered.length && (
            <p className="muted" style={{ fontSize: 14 }}>
              No matching questions. Try “city” or “Toast”.
            </p>
          )}
        </aside>
        <section className="ask-workspace">
          <div className="question-heading">
            <Pill tone="pink">{selected.topic}</Pill>
            <h2 style={{ marginTop: 17 }}>{selected.question}</h2>
            <p>{selected.explanation}</p>
          </div>
          <div className="inline-note">
            {selected.generator === "local-openai"
              ? "These queries were generated locally with OpenAI, then executed against the exported views. Independent human review is pending."
              : "These starter queries are build-authored and validated at export."}
          </div>
          <div className="sql-editor">
            <div className="sql-editor-top">
              <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <Code2 size={14} /> EDITABLE SQL
              </span>
              <CopyButton text={sql} />
            </div>
            <textarea
              aria-label="SQL query"
              value={sql}
              onChange={(e) => setSQL(e.target.value)}
              spellCheck={false}
            />
            <div className="sql-editor-bottom">
              <span>Read-only · bundled views · 500 row limit</span>
              <button className="button small" onClick={run} disabled={busy}>
                <Play size={12} />
                {busy ? "Running…" : "Run SQL"}
              </button>
            </div>
          </div>
          <div className="query-status" role="status">
            {status}
          </div>
          {error && (
            <div className="query-error" role="alert">
              {error}
            </div>
          )}
          {rows.length ? (
            <div className="result-table" tabIndex={0} role="region" aria-label="Query results">
              <table>
                <thead>
                  <tr>
                    {cols.map((c) => (
                      <th key={c} className={numericCols.has(c) ? "numeric" : undefined}>{c.replaceAll("_", " ")}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i}>
                      {cols.map((c) => (
                        <td key={c} className={numericCols.has(c) ? "numeric" : undefined}>
                          {row[c] === null
                            ? "—"
                            : typeof row[c] === "object"
                              ? JSON.stringify(row[c])
                              : String(row[c])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty title="No rows in this snapshot">
              The query is valid but has no matching data. Try another question
              or adjust its conditions.
            </Empty>
          )}
          <details className="schema-details">
            <summary>
              Explore the schema · {Object.keys(data.schema).length} bundled
              views
            </summary>
            <div className="schema-table">
              {Object.entries(data.schema).map(([view, columns]) => (
                <div key={view}>
                  <b>{view}</b>
                  <code>{columns}</code>
                </div>
              ))}
            </div>
          </details>
          <p className="table-note">
            The SQL engine downloads only when you run a query. The first load
            includes WebAssembly; later queries reuse the engine.
          </p>
        </section>
      </div>
    </div>
  );
}
