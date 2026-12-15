"use client";

import { useState } from "react";
import { AREAS, createRationDesk, maskCnic, type Family, type FamilyInput } from "@/lib/ration-desk";

const desk = createRationDesk();

type FormState = {
  name: string;
  cnic: string;
  phone: string;
  area: string;
  members: string;
  income: string;
};

const initialForm: FormState = {
  name: "",
  cnic: "",
  phone: "",
  area: "",
  members: "",
  income: "",
};

function statusLabel(status: Family["status"]): string {
  if (status === "eligible") return "Eligible";
  if (status === "review") return "Review";
  return "Not eligible";
}

export default function FamiliesPage() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [families, setFamilies] = useState<Family[]>([]);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toNumber(value: string): number {
    if (value.trim() === "") return Number.NaN;
    return Number(value);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    const input: FamilyInput = {
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: toNumber(form.members),
      income: toNumber(form.income),
    };

    const result = desk.registerFamily(input);
    if (!result.ok) {
      setMessage({ type: "error", text: result.error });
      return;
    }

    const saved = desk.getFamily(input.cnic);
    if (saved) {
      setFamilies((prev) => [...prev, saved]);
    }

    setMessage({
      type: "success",
      text: `Family registered. Status: ${statusLabel(result.status)}.`,
    });
    setForm(initialForm);
  }

  return (
    <main className="py-2 sm:py-4">
      <p>
        <a
          href="/"
          className="inline-flex items-center text-sm font-medium text-teal-700 underline-offset-4 hover:text-teal-800 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          &larr; Back to home
        </a>
      </p>

      <div className="mt-4 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Family registration</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Families</h1>
        <p className="mt-3 text-base leading-7 text-slate-600">
          Register a family and check their eligibility. CNICs are shown in masked form only.
        </p>
      </div>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">Register a family</h2>
          <p className="mt-1 text-sm text-slate-600">Enter the family details below. All fields are required.</p>
        </div>

        <form onSubmit={handleSubmit} aria-label="Register family">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700 md:col-span-2">
              Head of family name
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                name="name"
                autoComplete="name"
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              CNIC (42101-1234567-1)
              <input
                type="text"
                value={form.cnic}
                onChange={(e) => updateField("cnic", e.target.value)}
                name="cnic"
                placeholder="42101-1234567-1"
                autoComplete="off"
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Phone (11 digits, starts with 03)
              <input
                type="text"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                name="phone"
                placeholder="03001234567"
                autoComplete="tel"
                inputMode="numeric"
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Area
              <select
                value={form.area}
                onChange={(e) => updateField("area", e.target.value)}
                name="area"
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              >
                <option value="">Select an area</option>
                {AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Number of family members
              <input
                type="number"
                value={form.members}
                onChange={(e) => updateField("members", e.target.value)}
                name="members"
                min={1}
                max={20}
                step={1}
                inputMode="numeric"
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Monthly income (rupees)
              <input
                type="number"
                value={form.income}
                onChange={(e) => updateField("income", e.target.value)}
                name="income"
                min={0}
                step={1}
                inputMode="numeric"
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </label>

            <div className="md:col-span-2 pt-2">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                Register family
              </button>
            </div>
          </div>
        </form>
      </section>

      {message ? (
        <div
          role="status"
          aria-live="polite"
          className={`mt-4 rounded-lg border px-4 py-3 text-sm ${
            message.type === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          <p className="font-medium">{message.type === "error" ? "Could not register family" : "Success"}</p>
          <p className="mt-1">{message.text}</p>
        </div>
      ) : null}

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Registered families</h2>
            <p className="mt-1 text-sm text-slate-600">Saved families are listed below. CNICs are masked for privacy.</p>
          </div>
          <p className="text-sm text-slate-500">{families.length} total</p>
        </div>

        {families.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
            <p className="text-sm font-medium text-slate-700">No families registered yet.</p>
            <p className="mt-1 text-sm text-slate-500">Use the form above to register the first family.</p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold text-slate-700">Name</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-slate-700">CNIC (masked)</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-slate-700">Phone</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-slate-700">Area</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-slate-700">Members</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-slate-700">Monthly income</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {families.map((family) => (
                  <tr key={family.cnic} className="align-top">
                    <td className="px-4 py-3 text-slate-900">{family.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 sm:text-sm">{maskCnic(family.cnic)}</td>
                    <td className="px-4 py-3 text-slate-700">{family.phone}</td>
                    <td className="px-4 py-3 text-slate-700">{family.area}</td>
                    <td className="px-4 py-3 text-slate-700">{family.members}</td>
                    <td className="px-4 py-3 text-slate-700">{family.income}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          family.status === "eligible"
                            ? "bg-emerald-100 text-emerald-800"
                            : family.status === "review"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {statusLabel(family.status)}
                      </span>
                    </td>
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
