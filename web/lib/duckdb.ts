import { guardSQL, VIEWS } from "./sqlGuard";
let instance: Promise<import("@duckdb/duckdb-wasm").AsyncDuckDB> | undefined;
async function initialize() {
  const duckdb = await import("@duckdb/duckdb-wasm");
  const bundle = await duckdb.selectBundle({
    mvp: {
      mainModule: "/duckdb/duckdb-mvp.wasm",
      mainWorker: "/duckdb/duckdb-browser-mvp.worker.js",
    },
    eh: {
      mainModule: "/duckdb/duckdb-eh.wasm",
      mainWorker: "/duckdb/duckdb-browser-eh.worker.js",
    },
  });
  const worker = new Worker(bundle.mainWorker!);
  const db = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), worker);
  try {
    await db.instantiate(bundle.mainModule);
    const conn = await db.connect();
    await conn.query(
      `SET custom_extension_repository='${location.origin}/duckdb/extensions'; LOAD parquet; SET autoinstall_known_extensions=false; SET autoload_known_extensions=false;`,
    );
    for (const view of VIEWS) {
      const response = await fetch("/data/" + view + ".parquet");
      if (!response.ok) throw new Error("Missing snapshot table: " + view);
      await db.registerFileBuffer(
        view + ".parquet",
        new Uint8Array(await response.arrayBuffer()),
      );
      await conn.query(
        `CREATE TABLE ${view} AS SELECT * FROM read_parquet('${view}.parquet')`,
      );
    }
    await conn.query("SET enable_external_access=false;");
    await conn.close();
    return db;
  } catch (error) {
    await db.terminate();
    throw error;
  }
}
export async function runSQL(sql: string): Promise<Record<string, unknown>[]> {
  const guarded = guardSQL(sql);
  if (!instance)
    instance = initialize().catch((e) => {
      instance = undefined;
      throw e;
    });
  const db = await instance;
  const conn = await db.connect();
  try {
    const result = await conn.query(guarded);
    return result
      .toArray()
      .map((row) =>
        Object.fromEntries(
          Object.entries(row.toJSON()).map(([k, v]) => [
            k,
            typeof v === "bigint" ? Number(v) : v,
          ]),
        ),
      );
  } finally {
    await conn.close();
  }
}
