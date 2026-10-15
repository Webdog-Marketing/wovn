import { NextRequest, NextResponse } from "next/server";
import { createEnquiry, type EnquiryPayload } from "@/lib/airtable";
import { sendEnquiryNotification } from "@/lib/email";

export async function POST(req: NextRequest) {
  const body = (await req.json()) as EnquiryPayload;

  if (!body.organisationName || !body.email) {
    return NextResponse.json(
      { error: "Organisation name and email are required." },
      { status: 400 }
    );
  }

  let savedToAirtable = false;
  try {
    await createEnquiry(body);
    savedToAirtable = true;
  } catch (err) {
    // Logged with the real reason (visible in Vercel's runtime logs).
    console.error(err);
  }

  // Always try to email as well, so an enquiry is never lost if Airtable is
  // down, over its monthly quota, or misconfigured.
  const emailed = await sendEnquiryNotification(body, savedToAirtable);

  if (!savedToAirtable && !emailed) {
    return NextResponse.json(
      { error: "Something went wrong saving your enquiry. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
