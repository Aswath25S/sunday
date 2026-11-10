import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter-tight/500.css";
import "@fontsource/inter-tight/600.css";
import "./globals.css";
import { Shell } from "@/components/shell";
import { WebAnalytics } from "@/components/web-analytics";
export const metadata: Metadata = {
  title: {
    default: "Table Radar — Restaurant groups and competitor news",
    template: "%s · Table Radar",
  },
  description:
    "Prioritise outreach with ranked restaurant groups, website evidence, and estimated sales potential. Follow competitor product launches, partnerships, and market expansion.",
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Shell>{children}</Shell>
        {process.env.VERCEL === "1" && <WebAnalytics />}
      </body>
    </html>
  );
}
