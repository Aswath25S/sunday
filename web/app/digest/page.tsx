import Digest from "@/components/digest";
export const metadata = {
  title: "Competitor news by date",
  description:
    "Choose a date range to read collected competitor announcements and available summaries of what changed.",
};
export default function Page() {
  return <Digest />;
}
