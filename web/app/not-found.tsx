import { Button } from "@/components/ui";
export default function NotFound() {
  return (
    <div className="not-found">
      <span className="eyebrow" style={{ justifyContent: "center" }}>
        PAGE NOT FOUND · 404
      </span>
      <h1>We couldn’t find this page</h1>
      <p className="muted">
        The link may be incorrect or the page may have moved. Return to the
        homepage to explore restaurant groups and competitor news.
      </p>
      <Button href="/">Go to the homepage</Button>
    </div>
  );
}
