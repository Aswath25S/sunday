import {mkdir,copyFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
await mkdir(new URL('public/duckdb/',root),{recursive:true});
for(const file of ['duckdb-mvp.wasm','duckdb-eh.wasm','duckdb-browser-mvp.worker.js','duckdb-browser-eh.worker.js'])await copyFile(new URL('node_modules/@duckdb/duckdb-wasm/dist/'+file,root),new URL('public/duckdb/'+file,root));
