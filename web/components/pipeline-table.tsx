import { ExpandableTable } from "./expandable-table";

const stages = [
  {
    id: "find", title: "Find restaurant records", summary: "A combined list of restaurant locations in the study cities.",
    input: "Public restaurant listings from Overture Maps and Foursquare OS Places for the selected cities.",
    process: "Listings that appear to describe the same place are combined using provider IDs, restaurant names and map positions. Links back to the original records are kept.",
    limit: "Public listings can miss restaurants or contain old details. This is a starting list, not every restaurant in each city.",
  },
  {
    id: "classify", title: "Identify sit-down restaurants", summary: "A list of likely sit-down restaurants for further research.",
    input: "Listing categories, whether a restaurant is marked closed, source quality ratings and any reservation links found.",
    process: "Rules keep likely sit-down restaurants and remove closed locations, fast-food outlets, coffee shops and delivery-only businesses. Known quick-service chains are also left out of the shortlist.",
    limit: "These decisions are made by code. A person still needs to check a sample to measure how often the rules get them right.",
  },
  {
    id: "websites", title: "Read restaurant websites", summary: "Clues about restaurant services, software and prices, with links to the pages.",
    input: "Restaurant website addresses. The broader collection focuses on websites shared by at least three locations found in the data.",
    process: "The collector follows each website’s rules for automated visits. It looks for point-of-sale software (used to take orders and manage bills), loyalty and reservation tools, pay-at-table products, private dining and other services. Enough menu prices can provide a rough price level.",
    limit: "A page that cannot be read leaves a gap. A service mentioned on a group website is not proof that every location offers it.",
  },
  {
    id: "groups", title: "Connect locations into groups", summary: "Profiles that bring together locations believed to belong to the same group.",
    input: "The restaurant list, website addresses, statements about ownership and any manual corrections recorded in the project.",
    process: "Manual corrections take priority. Otherwise, locations are linked using ownership statements, a group’s own website or the same restaurant name with different location labels. Two restaurants using the same booking or ordering service are not grouped for that reason alone.",
    limit: "Sharing a website is a clue, not proof of ownership. Group membership still needs checking, and the data may miss some locations.",
  },
  {
    id: "customers", title: "Check for existing customers", summary: "A shortlist with suspected existing sunday customers removed.",
    input: "Names on the supplied public customer list, plus restaurant website links to sunday and mentions of Aloha Pay-At-Table.",
    process: "A customer match at one location is applied to the group. Matches labelled confirmed, likely or possible are all left out of Prospects so they are not presented as new sales opportunities.",
    limit: "Public information cannot identify every customer. The labels are research results; sunday’s own customer records would still need checking before outreach.",
  },
  {
    id: "rank", title: "Rank groups for research", summary: "An ordered shortlist with an explanation of each score.",
    input: "The locations found, clues about services and software, menu price estimates and the scoring rules explained below.",
    process: "Two scores describe how closely a group fits the target restaurant profile and which services might make sunday relevant. They are combined, reduced if another pay-at-table product is detected, and given a small bonus for an eligible same-city customer match. Each profile shows the calculation.",
    limit: "A higher score means a group may be worth researching first. It does not show that the group wants to buy. Missing website information can affect its position.",
  },
  {
    id: "news", title: "Collect competitor announcements", summary: "Dated news and product updates linked to their original sources.",
    input: "Company news pages, product-update archives and other checked announcements about the tracked providers.",
    process: "The news collection runs separately from restaurant research. It keeps dated announcements, removes repeats and labels updates such as product launches, partnerships and expansion. Each item links to the original article.",
    limit: "Some archives cannot be accessed or do not give clear dates. An empty company feed does not mean nothing happened. Independent review of the selected news is still pending.",
  },
  {
    id: "digest", title: "Prepare summaries and publish", summary: "Saved news summaries and the restaurant results shown on this website.",
    input: "The collected news, restaurant profiles, scores and prepared data questions.",
    process: "Before publication, AI helps prepare news summaries linked to their sources. The site then reads the saved results. Custom dates select from the collected news, and Ask lets readers explore the data with prepared questions or their own SQL queries.",
    limit: "The site shows data collected up to its stated date, not live updates. The AI summaries still need independent review. Ask does not turn arbitrary English questions into new AI answers.",
  },
];

export function PipelineTable() {
  return <ExpandableTable caption="Table Radar pipeline stages and outputs" rows={stages.map(stage => ({
    id: stage.id, title: stage.title, summary: stage.summary,
    details: <dl><div><dt>Inputs</dt><dd>{stage.input}</dd></div><div><dt>What happens</dt><dd>{stage.process}</dd></div><div><dt>Limitations</dt><dd>{stage.limit}</dd></div></dl>,
  }))} />;
}
