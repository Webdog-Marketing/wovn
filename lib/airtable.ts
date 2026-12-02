const apiKey = process.env.AIRTABLE_API_KEY;
const baseId = process.env.AIRTABLE_BASE_ID;

const BASE_URL = "https://api.airtable.com/v0";

function assertConfigured() {
  if (!apiKey || !baseId) {
    throw new Error("Missing AIRTABLE_API_KEY or AIRTABLE_BASE_ID env vars");
  }
}

export type ClientRecord = {
  slug: string;
  name: string;
  category: string;
  shopifyCollectionHandle: string;
  heroCopy: string;
  heroImageUrl?: string;
};

// Reads run server-side only (this file is never imported into a client component)
export async function getAllClients(): Promise<ClientRecord[]> {
  assertConfigured();

  const res = await fetch(
    `${BASE_URL}/${baseId}/Clients?view=Grid%20view`,
    {
      headers: { Authorization: `Bearer ${apiKey}` },
      // Client data only changes when someone edits Airtable by hand, so
      // there's no need to poll often — this cuts Airtable API usage
      // drastically versus checking every few minutes. Tagged so it can be
      // force-refreshed instantly via /api/revalidate right after an edit.
      next: { revalidate: 21600, tags: ["clients"] },
    }
  );

  if (!res.ok) {
    throw new Error(`Airtable error fetching Clients: ${res.status}`);
  }

  const json = await res.json();

  const fromAirtable: ClientRecord[] = json.records
    .map((r: { fields: Record<string, string> }) => ({
      slug: (r.fields["Slug"] ?? "").trim(),
      name: (r.fields["Name"] ?? "").trim(),
      category: r.fields["Category"] ?? "",
      shopifyCollectionHandle: (r.fields["Shopify collection handle"] ?? "").trim(),
      heroCopy: r.fields["Hero copy"] ?? "",
      heroImageUrl: r.fields["Hero image URL"],
    }))
    // Skip half-filled or blank Airtable rows, which otherwise render an empty
    // card linking to /shops/undefined.
    .filter((c: ClientRecord) => c.slug && c.name && c.shopifyCollectionHandle);

  return withFallbackClients(fromAirtable);
}

// Shops that should always appear, even before (or without) an Airtable row.
// If Airtable has a row with the same slug, Airtable wins, so copy can still be
// edited there.
const FALLBACK_CLIENTS: ClientRecord[] = [
  {
    slug: "kiribati-islands-football-federation",
    name: "Kiribati Islands Football Federation",
    category: "Federation",
    shopifyCollectionHandle: "kiribati-islands-football-federation",
    heroCopy:
      "The official WOVN x Kiribati Islands Football 2027 kit. Profits support the development of football in Kiribati.",
  },
];

export function withFallbackClients(clients: ClientRecord[]): ClientRecord[] {
  const have = new Set(clients.map((c) => c.slug));
  return [...clients, ...FALLBACK_CLIENTS.filter((c) => !have.has(c.slug))];
}

export async function getClientBySlug(slug: string): Promise<ClientRecord | null> {
  const clients = await getAllClients();
  return clients.find((c) => c.slug === slug) ?? null;
}

export type EnquiryPayload = {
  organisationName: string;
  organisationType: string;
  contactName: string;
  email: string;
  phone: string;
  country: string;
  garmentTypes: string[];
  hasLogo: string;
  styleNotes: string;
  storyNotes: string;
  timeline: string;
  budgetRange: string;
};

export async function createEnquiry(payload: EnquiryPayload) {
  assertConfigured();

  const res = await fetch(`${BASE_URL}/${baseId}/Enquiries`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      // typecast lets Airtable add a missing dropdown option (e.g. a budget band)
      // instead of rejecting the whole enquiry.
      typecast: true,
      fields: {
        "Organisation name": payload.organisationName,
        "Organisation type": payload.organisationType,
        "Contact name": payload.contactName,
        Email: payload.email,
        Phone: payload.phone,
        Country: payload.country,
        "Garment types": payload.garmentTypes,
        "Has logo": payload.hasLogo,
        "Style notes": payload.styleNotes,
        "Story notes": payload.storyNotes,
        Timeline: payload.timeline,
        "Budget range": payload.budgetRange,
        Status: "New",
      },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Airtable error creating enquiry: ${res.status} ${text}`);
  }

  return res.json();
}
