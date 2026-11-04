import raw from "@/public/data/snapshot.json";
import type { Snapshot } from "./data";
export const data = raw as unknown as Snapshot;
export { money, label, dateLabel } from "./data";
