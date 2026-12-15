"use client";

import { useState } from "react";
import {
  ITEMS,
  checkPackage,
  createRationDesk,
  maskCnic,
  type DistributionRecord,
  type Family,
  type Item,
  type PackageCheck,
} from "@/lib/ration-desk";

const desk = createRationDesk();

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

const LABELS: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

type Message = { type: "success" | "error"; text: string };

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function statusLabel(status: Family["status"]): string {
  if (status === "eligible") return "Eligible";
  if (status === "review") return "Review";
  return "Not eligible";
}

function statusClass(status: Family["status"]): string {
  if (status === "eligible") return "bg-green-100 text-green-800";
  if (status === "review") return "bg-amber-100 text-amber-800";
  return "bg-red-100 text-red-800";
}

function monthOf(date: string): string {
  return date.slice(0, 7);
}

function formatItems(items: Record<Item, number>): string {
  return ITEMS.map((item) => `${LABELS[item]} ${items[item]}`).join(", ");
}

export default function DistributionPage() {
  const [cnicInput, setCnicInput] = useState("");
  const [date, setDate] = useState(todayIso());
  const [family, setFamily] = useState<Family | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [history, setHistory] = useState<DistributionRecord[]>(() => desk.getDistributionHistory());
  const [stock, setStock] = useState(() => desk.getStock());
  const [submitting, setSubmitting] = useState(false);

  const preview: PackageCheck | null = family ? checkPackage(family.members, stock) : null;
  const alreadyReceived =
    !!family && date.length >= 7 && history.some((record) => record.cnic === maskCnic(family.cnic) && monthOf(record.date) === monthOf(date));

  function refresh() {
    setStock(desk.getStock());
    setHistory(desk.getDistributionHistory());
    if (family) {
      setFamily(desk.getFamily(family.cnic) ?? null);
    }
  }

  function handleLookup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setLookupError(null);

    const cnic = cnicInput.trim();
    if (!cnic) {
      setFamily(null);
      setLookupError("Enter a CNIC to look up a family.");
      return;
    }

    const found = desk.getFamily(cnic);
    if (!found) {
      setFamily(null);
      setLookupError("This CNIC is not registered.");
      return;
    }

    setFamily(found);
    setStock(desk.getStock());
    setHistory(desk.getDistributionHistory());
  }

  let disabledReason = "";
  if (!family) {
    disabledReason = "Look up a registered family first.";
  } else if (family.status === "review") {
    disabledReason = "This family is in review. A supervisor must check first. No ration can be given yet.";
  } else if (family.status === "not_eligible") {
    disabledReason = "This family is not eligible for ration.";
  } else if (alreadyReceived) {
    disabledReason = "This family has already received ration this calendar month.";
  } else if (preview && preview.ok && !preview.enough) {
    disabledReason = `Insufficient stock. Not enough: ${preview.shortItems.join(", ")}.`;
  } else if (preview && !preview.ok) {
    disabledReason = preview.error;
  }

  const canDistribute = !!family && family.status === "eligible" && !alreadyReceived && !!preview && preview.ok && preview.enough && !submitting;

  function handleDistribute() {
    if (!family || !canDistribute) return;
    setSubmitting(true);
    setMessage(null);

    const result = desk.distribute(family.cnic, date);
    if (!result.ok) {
      setMessage({ type: "error", text: result.error });
      refresh();
      setSubmitting(false);
      return;
    }

    setMessage({ type: "success", text: `Ration distributed. Slip #${result.slip}.` });
    refresh();
    setSubmitting(false);
  }

  return (
    <main className="py-8 sm:py-12">
      <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Welfare desk</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Distribution Day</h1>
      <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
        Look up a registered family, confirm they can receive ration, and record the handout. The system checks
        eligibility, monthly limit, and stock before giving ration.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="lookup-heading">
          <h2 id="lookup-heading" className="text-xl font-semibold text-slate-900">Find family</h2>
          <p className="mt-1 text-sm text-slate-600">Enter the family CNIC and confirm the distribution date.</p>

          <form onSubmit={handleLookup} className="mt-4 space-y-4">
            <div>
              <label htmlFor="cnic" className="block text-sm font-medium text-slate-700">Family CNIC</label>
              <input
                id="cnic"
                name="cnic"
                type="text"
                value={cnicInput}
                onChange={(e) => setCnicInput(e.target.value)}
                placeholder="42101-1234567-1"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-slate-700">Distribution date</label>
              <input
                id="date"
                name="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
              <p className="mt-1 text-xs text-slate-500">Use YYYY-MM-DD. Defaults to today.</p>
            </div>
            <button
              type="submit"
              className="inline-flex rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Check family
            </button>
          </form>

          {lookupError ? (
            <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {lookupError}
            </p>
          ) : null}

          {family ? (
            <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">Head of family</p>
                  <p className="text-lg font-semibold text-slate-900">{family.name}</p>
                  <p className="mt-1 text-sm text-slate-700">CNIC: <span className="font-mono">{maskCnic(family.cnic)}</span></p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusClass(family.status)}`}>
                    {statusLabel(family.status)}
                  </span>
                  <span className="inline-block rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-800">
                    {family.members >= 5 ? "Large" : "Small"} package
                  </span>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-slate-500">Area</dt>
                  <dd className="font-medium text-slate-900">{family.area}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Family size</dt>
                  <dd className="font-medium text-slate-900">{family.members} members</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Monthly check</dt>
                  <dd className="font-medium text-slate-900">{alreadyReceived ? "Already received" : "Not received this month"}</dd>
                </div>
              </dl>
            </div>
          ) : null}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="preview-heading">
          <h2 id="preview-heading" className="text-xl font-semibold text-slate-900">Stock preview</h2>
          <p className="mt-1 text-sm text-slate-600">Required package vs available stock for all 5 items.</p>

          {family && preview && preview.ok ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[28rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th scope="col" className="py-2 pr-3 font-medium">Item</th>
                    <th scope="col" className="py-2 pr-3 font-medium">Required</th>
                    <th scope="col" className="py-2 pr-3 font-medium">Available</th>
                    <th scope="col" className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {ITEMS.map((item) => {
                    const required = preview.required[item];
                    const available = preview.available[item];
                    const enough = available >= required;
                    return (
                      <tr key={item} className="border-b border-slate-100 last:border-0">
                        <th scope="row" className="py-3 pr-3 font-medium text-slate-800">{LABELS[item]}</th>
                        <td className="py-3 pr-3 text-slate-700">{required} {UNITS[item]}</td>
                        <td className="py-3 pr-3 text-slate-700">{available} {UNITS[item]}</td>
                        <td className="py-3">
                          <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${enough ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                            {enough ? "Enough" : "Insufficient"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 rounded-md border border-slate-200 bg-slate-50 px-3 py-4 text-sm text-slate-600">
              Look up a family to see the required package and available stock.
            </p>
          )}

          <div className="mt-6 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={handleDistribute}
              disabled={!canDistribute}
              className="inline-flex rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              {submitting ? "Distributing..." : "Distribute ration"}
            </button>
            {disabledReason ? (
              <p className="mt-2 text-sm text-slate-600">{disabledReason}</p>
            ) : (
              <p className="mt-2 text-sm text-green-700">Stock is enough. You can distribute this package.</p>
            )}

            <div aria-live="polite" className="mt-4">
              {message ? (
                <div
                  className={`rounded-md border px-3 py-3 text-sm ${message.type === "success" ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-800"}`}
                  role={message.type === "error" ? "alert" : "status"}
                >
                  {message.text}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </div>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="history-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="history-heading" className="text-xl font-semibold text-slate-900">Distribution history</h2>
          <p className="text-sm text-slate-500">Newest first</p>
        </div>

        {history.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600">No distributions recorded yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[48rem] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th scope="col" className="py-2 pr-3 font-medium">Slip</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Date</th>
                  <th scope="col" className="py-2 pr-3 font-medium">CNIC</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Head of family</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Package</th>
                  <th scope="col" className="py-2 font-medium">Items given</th>
                </tr>
              </thead>
              <tbody>
                {history.map((record) => (
                  <tr key={`${record.slip}-${record.date}-${record.cnic}`} className="border-b border-slate-100 align-top last:border-0">
                    <td className="py-3 pr-3 font-medium text-slate-900">#{record.slip}</td>
                    <td className="py-3 pr-3 text-slate-700">{record.date}</td>
                    <td className="py-3 pr-3 font-mono text-slate-700">{record.cnic}</td>
                    <td className="py-3 pr-3 text-slate-700">{record.headName}</td>
                    <td className="py-3 pr-3 text-slate-700">{record.packageSize === "small" ? "Small" : "Large"}</td>
                    <td className="py-3 text-slate-700">{formatItems(record.items)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
