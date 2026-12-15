# ORRAVELLE

Premium travel concierge website built with Next.js 14, React 18 and Tailwind CSS.

## Local development

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

## Booking enquiry email

Booking enquiries and newsletter subscription requests are sent through the Resend API from the server-side route:

- `app/api/enquiries/route.ts`

Configure these environment variables in Vercel (**Settings → Environment Variables**) and in a local `.env.local` file when testing locally:

| Variable | Purpose | Default |
| --- | --- | --- |
| `RESEND_API_KEY` | Resend API key (keep private) | Required |
| `ORRAVELLE_ENQUIRY_EMAIL` | Inbox receiving enquiries | `info@eisora.in` |
| `ORRAVELLE_FROM_EMAIL` | Verified sender identity | `ORRAVELLE Bookings <bookings@eisora.in>` |

The recipient can be changed later by updating `ORRAVELLE_ENQUIRY_EMAIL` in Vercel; no code change is needed.

Never commit `.env.local` or a real API key. `.env.example` contains placeholders only.

## Enquiry behaviour

The property search form collects the selected destination, dates, guest count and accommodation preference, then opens the booking enquiry form. It does not claim to check live hotel inventory or confirm reservations. A booking is only a request for the ORRAVELLE team to follow up.

The newsletter form currently emails a subscription notification to the configured enquiry inbox. It is not connected to a mailing-list provider or subscriber database yet.

## Deploy

Push changes to the connected GitHub branch. Vercel will build and deploy the Next.js application. After changing environment variables, redeploy so the new values are available to the running deployment.
