"use client";

import { FormEvent, useEffect, useState } from "react";

type EnquiryDetails = {
  destination?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: string;
  accommodation?: string;
  message?: string;
};

const EMPTY: EnquiryDetails = {};

export function openBookingEnquiry(details: EnquiryDetails = {}) {
  window.dispatchEvent(new CustomEvent("orravelle:booking", { detail: details }));
}

export default function BookingEnquiryModal() {
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState<EnquiryDetails>(EMPTY);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<EnquiryDetails>;
      setDetails(custom.detail || EMPTY);
      setMessage(custom.detail?.message || "");
      setStatus("idle");
      setError("");
      setOpen(true);
    };
    window.addEventListener("orravelle:booking", handler);
    return () => window.removeEventListener("orravelle:booking", handler);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && status !== "sending") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "booking",
          name,
          email,
          phone,
          destination: details.destination || "",
          checkIn: details.checkIn || "",
          checkOut: details.checkOut || "",
          guests: details.guests || "1",
          accommodation: details.accommodation || "Not specified",
          budget,
          message,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to send your enquiry. Please try again.");
      setStatus("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[250] overflow-y-auto overscroll-contain bg-black/70 px-3 py-3 backdrop-blur-sm sm:px-5 sm:py-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && status !== "sending") setOpen(false);
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className="relative mx-auto my-0 max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-3xl bg-white p-5 text-[#17211d] shadow-2xl sm:max-h-[calc(100dvh-2.5rem)] sm:p-7 md:p-8"
      >
        <div className="sticky top-0 z-20 -mr-1 -mt-1 mb-2 flex h-0 justify-end">
          <button
            type="button"
            onClick={() => setOpen(false)}
            disabled={status === "sending"}
            aria-label="Close enquiry form"
            className="-translate-y-1 rounded-full border border-gray-200 bg-white/95 px-3 py-1.5 text-xl leading-none shadow-sm backdrop-blur disabled:opacity-40"
          >
            ×
          </button>
        </div>

        {status === "success" ? (
          <div className="py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lime-100 text-2xl">✓</div>
            <h2 className="mt-5 font-display text-2xl font-bold">Enquiry received</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-600">
              Thank you for considering ORRAVELLE. Your enquiry has been sent to our travel team. We’ll get back to you soon.
            </p>
            <button onClick={() => setOpen(false)} className="mt-7 rounded-full bg-[#b6ff3c] px-7 py-3 text-sm font-semibold">
              Done
            </button>
          </div>
        ) : (
          <>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8b744f]">Your journey starts here</p>
            <h2 id="booking-title" className="mt-2 pr-8 font-display text-2xl font-bold md:text-3xl">
              Plan your ORRAVELLE escape
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Share a few details and our travel team will contact you to shape your trip.
            </p>

            <form onSubmit={submit} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium">
                Full name *
                <input required autoComplete="name" value={name} onChange={e => setName(e.target.value)} className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-3 outline-none focus:border-[#9bbf48]" placeholder="Your name" />
              </label>
              <label className="text-sm font-medium">
                Email address *
                <input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-3 outline-none focus:border-[#9bbf48]" placeholder="you@example.com" />
              </label>
              <label className="text-sm font-medium">
                Phone / WhatsApp
                <input type="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-3 outline-none focus:border-[#9bbf48]" placeholder="Optional" />
              </label>
              <label className="text-sm font-medium">
                Destination *
                <input required value={details.destination || ""} onChange={e => setDetails(v => ({ ...v, destination: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-3 outline-none focus:border-[#9bbf48]" placeholder="Where would you like to go?" />
              </label>
              <label className="text-sm font-medium">
                Check-in
                <input type="date" min={new Date().toISOString().slice(0, 10)} value={details.checkIn || ""} onChange={e => setDetails(v => ({ ...v, checkIn: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-3 outline-none focus:border-[#9bbf48]" />
              </label>
              <label className="text-sm font-medium">
                Check-out
                <input type="date" min={details.checkIn || new Date().toISOString().slice(0, 10)} value={details.checkOut || ""} onChange={e => setDetails(v => ({ ...v, checkOut: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-3 outline-none focus:border-[#9bbf48]" />
              </label>
              <label className="text-sm font-medium">
                Travellers
                <input type="number" min="1" max="30" value={details.guests || "1"} onChange={e => setDetails(v => ({ ...v, guests: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-3 outline-none focus:border-[#9bbf48]" />
              </label>
              <label className="text-sm font-medium">
                Accommodation
                <select value={details.accommodation || "Not specified"} onChange={e => setDetails(v => ({ ...v, accommodation: e.target.value }))} className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-3 outline-none focus:border-[#9bbf48]">
                  {["Not specified", "Hotel", "Apartment", "Villa", "House", "Resort"].map(x => <option key={x}>{x}</option>)}
                </select>
              </label>
              <label className="text-sm font-medium sm:col-span-2">
                Estimated budget
                <input value={budget} onChange={e => setBudget(e.target.value)} className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-3 outline-none focus:border-[#9bbf48]" placeholder="e.g. ₹1,00,000 per person" />
              </label>
              <label className="text-sm font-medium sm:col-span-2">
                Anything else we should know?
                <textarea rows={3} value={message} onChange={e => setMessage(e.target.value)} className="mt-1.5 w-full resize-y rounded-xl border border-gray-200 px-3 py-3 outline-none focus:border-[#9bbf48]" placeholder="Interests, preferences, special requests…" />
              </label>
              {status === "error" && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{error}</p>}
              <div className="flex flex-col-reverse gap-3 pb-1 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-gray-500">Your details are used only to respond to this enquiry.</p>
                <button disabled={status === "sending"} className="rounded-full bg-[#b6ff3c] px-7 py-3 text-sm font-semibold text-[#17211d] disabled:cursor-wait disabled:opacity-60">
                  {status === "sending" ? "Sending…" : "Send booking enquiry"}
                </button>
              </div>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
