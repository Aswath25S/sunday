"use client";
import { Analytics } from "@vercel/analytics/next";
import { pageAnalyticsEvent } from "@/lib/analytics";

export function WebAnalytics() {
  return <Analytics beforeSend={pageAnalyticsEvent} />;
}
