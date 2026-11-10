/** Product-scope wording checked against the linked primary sites on 2026-11-09.
 * This does not verify integrations with sunday or historical news coverage. */
export const scopeLabels: Record<string, string> = {
  pos: "POS and commerce platforms",
  ordering: "Ordering and guest software",
  order_pay: "Order-and-pay products",
};
const scopes: Record<string, { type: string; description: string; source: string }> = {
  toast: { type: "pos", description: "A POS and restaurant-management platform with payments, ordering, and guest tools; it also offers retail products.", source: "https://pos.toasttab.com/" },
  square: { type: "pos", description: "A payments and commerce platform serving restaurants, retail, beauty, and other businesses.", source: "https://squareup.com/us/en" },
  lightspeed: { type: "pos", description: "A POS and commerce platform with restaurant, retail, and golf products, including payments.", source: "https://www.lightspeedhq.com/" },
  meandu: { type: "order_pay", description: "A hospitality guest-experience platform with ordering, payments, CRM, loyalty, and reservations.", source: "https://www.meandu.com/" },
  clover: { type: "pos", description: "A POS and payments platform serving restaurants, retail, services, and other small businesses.", source: "https://www.clover.com/" },
  "ncr-voyix": { type: "pos", description: "A commerce and POS technology provider with restaurant and retail applications.", source: "https://www.ncrvoyix.com/" },
  spoton: { type: "pos", description: "A restaurant-technology provider with POS, ordering, reservations, marketing, and staff-management tools.", source: "https://www.spoton.com/" },
  shift4: { type: "pos", description: "Shift4’s restaurant POS offering, formerly SkyTab and now branded Shift4 Dine, alongside payment processing.", source: "https://releasenotes.shift4.com/announcements/skytab-is-becoming-shift4-dine" },
  olo: { type: "ordering", description: "A restaurant software platform spanning digital ordering, delivery, payments, loyalty, and guest data.", source: "https://www.olo.com/" },
  qodeup: { type: "order_pay", description: "A hospitality technology provider with pay-at-table, order-and-pay, POS terminals, digital menus, and loyalty products.", source: "https://qodeup.com/it/" },
  upngo: { type: "order_pay", description: "A restaurant pay-at-table provider offering QR-code checkout and handheld payments.", source: "https://upngo.com/faq/" },
  eats365: { type: "pos", description: "A restaurant POS ecosystem with ordering, kitchen, self-service, and payment products.", source: "https://www.eats365pos.com/" },
  qu: { type: "pos", description: "A restaurant POS and commerce platform for multi-location brands, connecting ordering and operations.", source: "https://www.qubeyond.com/" },
};
export const companyScope = (id: string) => scopes[id] || { type: "other", description: "A tracked company with products relevant to the restaurant technology market; its scope needs review.", source: "" };
