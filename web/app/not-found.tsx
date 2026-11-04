import { Button } from "@/components/ui";
export default function NotFound() {
  return (
    <div className="not-found">
      <span className="eyebrow" style={{ justifyContent: "center" }}>
        OFF THE RADAR · 404
      </span>
      <h1>Nothing at this table.</h1>
      <p className="muted">This page isn’t part of the current snapshot.</p>
      <Button href="/">Back to the radar</Button>
    </div>
  );
}
