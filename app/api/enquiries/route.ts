import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type Payload = {
  type?: "booking" | "newsletter";
  name?: string;
  email?: string;
  phone?: string;
  destination?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: string;
  accommodation?: string;
  budget?: string;
  message?: string;
};

type EmailField = [label: string, value: string];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const recentRequests = new Map<string, number[]>();

function clean(value: unknown, max = 1000): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[char];
  });
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (recentRequests.get(key) || []).filter(
    (time) => now - time < 10 * 60 * 1000
  );

  if (recent.length >= 5) return true;

  recent.push(now);
  recentRequests.set(key, recent);
  return false;
}

function buildEmailHtml(title: string, fields: EmailField[], intro?: string): string {
  const rows = fields
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:12px;border-bottom:1px solid #e8e8e8;font-weight:600;width:36%;vertical-align:top">
            ${escapeHtml(label)}
          </td>
          <td style="padding:12px;border-bottom:1px solid #e8e8e8;white-space:pre-wrap;vertical-align:top">
            ${escapeHtml(value || "Not provided")}
          </td>
        </tr>`
    )
    .join("");

  return `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:680px;margin:0 auto;color:#17211d;line-height:1.55">
      <div style="padding:24px 26px;background:#f5f4ef;border-radius:14px 14px 0 0">
        <p style="margin:0 0 8px;color:#8b744f;font-size:11px;font-weight:bold;letter-spacing:2px">ORRAVELLE</p>
        <h2 style="margin:0;font-size:23px">${escapeHtml(title)}</h2>
        ${intro ? `<p style="margin:10px 0 0;color:#59615d">${escapeHtml(intro)}</p>` : ""}
      </div>
      <table role="presentation" style="border-collapse:collapse;width:100%;border:1px solid #e8e8e8">
        ${rows}
      </table>
      <p style="padding:16px 4px;color:#777;font-size:12px">
        This email was generated from the ORRAVELLE website enquiry form.
      </p>
    </div>`;
}

async function sendResendEmail(args: {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ ok: boolean; id?: string; error?: string }> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${args.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: args.from,
      to: [args.to],
      subject: args.subject,
      html: args.html,
      ...(args.replyTo ? { reply_to: args.replyTo } : {}),
    }),
    cache: "no-store",
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error("Resend email failed:", {
      to: args.to,
      status: response.status,
      error: result,
    });
    return {
      ok: false,
      error: typeof result?.message === "string" ? result.message : `Resend returned ${response.status}`,
    };
  }

  return { ok: true, id: typeof result?.id === "string" ? result.id : undefined };
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  let body: Payload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const type = body.type === "newsletter" ? "newsletter" : "booking";
  const email = clean(body.email, 254);

  if (!emailPattern.test(email)) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 }
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient = (
    process.env.ORRAVELLE_ENQUIRY_EMAIL || "info@eisora.in"
  ).trim();
  const sender = (
    process.env.ORRAVELLE_FROM_EMAIL ||
    "ORRAVELLE Bookings <bookings@eisora.in>"
  ).trim();

  if (!apiKey) {
    return NextResponse.json(
      { error: "Email service is not configured. Please contact us directly." },
      { status: 503 }
    );
  }

  if (!emailPattern.test(recipient)) {
    console.error("ORRAVELLE_ENQUIRY_EMAIL is not a valid email address.");
    return NextResponse.json(
      { error: "The booking notification recipient is not configured correctly." },
      { status: 503 }
    );
  }

  const name = clean(body.name, 120);
  const destination = clean(body.destination, 160);

  if (type === "booking" && (!name || !destination)) {
    return NextResponse.json(
      { error: "Please provide your name and destination." },
      { status: 400 }
    );
  }

  const checkIn = clean(body.checkIn, 30);
  const checkOut = clean(body.checkOut, 30);
  const guests = clean(body.guests, 3) || "1";
  const accommodation = clean(body.accommodation, 50);
  const phone = clean(body.phone, 50);
  const budget = clean(body.budget, 120);
  const message = clean(body.message, 2000);

  if (type === "booking") {
    if (checkIn && !/^\d{4}-\d{2}-\d{2}$/.test(checkIn)) {
      return NextResponse.json(
        { error: "Please provide a valid check-in date." },
        { status: 400 }
      );
    }

    if (checkOut && !/^\d{4}-\d{2}-\d{2}$/.test(checkOut)) {
      return NextResponse.json(
        { error: "Please provide a valid check-out date." },
        { status: 400 }
      );
    }

    if (checkIn && checkOut && new Date(checkOut) <= new Date(checkIn)) {
      return NextResponse.json(
        { error: "Check-out must be after check-in." },
        { status: 400 }
      );
    }

    const guestCount = Number(guests);
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 30) {
      return NextResponse.json(
        { error: "Travellers must be between 1 and 30." },
        { status: 400 }
      );
    }
  }

  if (type === "newsletter") {
    const newsletterFields: EmailField[] = [["Subscriber email", email]];
    const notification = await sendResendEmail({
      apiKey,
      from: sender,
      to: recipient,
      subject: "New ORRAVELLE newsletter subscription",
      html: buildEmailHtml(
        "New newsletter subscription",
        newsletterFields,
        "A visitor subscribed through the ORRAVELLE website."
      ),
      replyTo: email,
    });

    if (!notification.ok) {
      return NextResponse.json(
        { error: "We couldn't process your subscription email. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  }

  const fields: EmailField[] = [
    ["Customer name", name],
    ["Customer email", email],
    ["Phone / WhatsApp", phone],
    ["Destination", destination],
    ["Check-in date", checkIn],
    ["Check-out date", checkOut],
    ["Number of travellers", guests],
    ["Accommodation preference", accommodation],
    ["Estimated budget", budget],
    ["Additional requirements", message],
  ];

  const businessEmail = await sendResendEmail({
    apiKey,
    from: sender,
    to: recipient,
    subject: `New ORRAVELLE booking enquiry — ${destination} — ${name}`,
    html: buildEmailHtml(
      "New travel booking enquiry",
      fields,
      "A customer has submitted a travel enquiry. Please review the requirements below and contact the customer."
    ),
    replyTo: email,
  });

  const customerEmail = await sendResendEmail({
    apiKey,
    from: sender,
    to: email,
    subject: `We received your ORRAVELLE travel enquiry — ${destination}`,
    html: buildEmailHtml(
      "Your travel enquiry has been received",
      fields,
      `Hi ${name}, thank you for contacting ORRAVELLE. We have received your enquiry and included a copy of the details you submitted below. Our travel team will review your requirements and get back to you soon.`
    ),
  });

  if (!businessEmail.ok || !customerEmail.ok) {
    console.error("ORRAVELLE booking email delivery status:", {
      businessEmailSent: businessEmail.ok,
      customerEmailSent: customerEmail.ok,
      businessEmailId: businessEmail.id,
      customerEmailId: customerEmail.id,
    });

    return NextResponse.json(
      {
        error:
          "Your enquiry could not be fully emailed. Please contact us directly or try submitting again shortly.",
        businessEmailSent: businessEmail.ok,
        customerEmailSent: customerEmail.ok,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    businessEmailSent: true,
    customerEmailSent: true,
  });
}