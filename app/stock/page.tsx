"use client";

import { useState } from "react";
import {
  ITEMS,
  PACKAGES,
  checkPackage,
  createRationDesk,
  getStockStatus,
  type Item,
  type PackageCheck,
  type StockStatus,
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

function badgeClass(status: StockStatus): string {
  if (status === "In stock") return "bg-green-100 text-green-800";
  if (status === "Low stock") return "bg-amber-100 text-amber-800";
  return "bg-red-100 text-red-800";
}

export default function StockPage() {
  const [stock, setStock] = useState(() => desk.getStock());
  const [item, setItem] = useState<Item>("flour");
  const [quantity, setQuantity] = useState("");
  const [addMessage, setAddMessage] = useState<Message | null>(null);
  const [familySize, setFamilySize] = useState("1");
  const [check, setCheck] = useState<PackageCheck | null>(null);

  function refreshStock() {
    setStock(desk.getStock());
  }

  function submitAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = quantity.trim() === "" ? Number.NaN : Number(quantity);
    const result = desk.addStock(item, value);

    if (!result.ok) {
      setAddMessage({ type: "error", text: result.error });
      return;
    }

    refreshStock();
    setAddMessage({ type: "success", text: `Added ${quantity} to ${LABELS[item].toLowerCase()}.` });
    setQuantity("");
  }

  function submitCheck(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const size = familySize.trim() === "" ? Number.NaN : Number(familySize);
    const result = checkPackage(size, desk.getStock());

    if (!result.ok) {
      setCheck(result);
      return;
    }

    setCheck(result);
    refreshStock();
  }

  return (
    <main className="py-8 sm:py-12">
      <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Welfare desk</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Stock</h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
        See current ration quantities, add supplies when they arrive, and check a package before distribution.
        Checking a package never changes stock.
      </p>

      <div className="mt-10 space-y-8 lg:grid lg:grid-cols-2 lg:gap-8 lg:space-y-0">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="inventory-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="inventory-heading" className="text-xl font-semibold text-slate-900">
              Current inventory
            </h2>
            <p className="text-sm text-slate-500">Whole-number quantities</p>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th scope="col" className="py-2 pr-3 font-medium">Item</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Unit</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Quantity</th>
                  <th scope="col" className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((name) => {
                  const status = getStockStatus(stock[name]);
                  return (
                    <tr key={name} className="border-b border-slate-100 last:border-0">
                      <th scope="row" className="py-3 pr-3 font-medium text-slate-800">{LABELS[name]}</th>
                      <td className="py-3 pr-3 text-slate-600">{UNITS[name]}</td>
                      <td className="py-3 pr-3 tabular-nums text-slate-900">{stock[name]}</td>
                      <td className="py-3">
                        <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${badgeClass(status)}`}>
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="add-heading">
          <h2 id="add-heading" className="text-xl font-semibold text-slate-900">Add stock</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Choose one item and enter a whole number greater than 0.
          </p>
          <form onSubmit={submitAdd} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="add-item" className="block text-sm font-medium text-slate-800">Stock item</label>
              <select
                id="add-item"
                value={item}
                onChange={(e) => setItem(e.target.value as Item)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                {ITEMS.map((name) => (
                  <option key={name} value={name}>{LABELS[name]} ({UNITS[name]})</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="add-quantity" className="block text-sm font-medium text-slate-800">Quantity</label>
              <input
                id="add-quantity"
                type="number"
                step={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                aria-describedby="add-message"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white transition hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Add stock
            </button>
            <p id="add-message" role="status" aria-live="polite" className="min-h-6 text-sm font-medium">
              {addMessage?.text}
            </p>
          </form>
        </section>
      </div>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="packages-heading">
        <h2 id="packages-heading" className="text-xl font-semibold text-slate-900">Package check</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          This is a preview only. Checking a package does not deduct stock or create a slip.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th scope="col" className="py-2 pr-3 font-medium">Package</th>
                <th scope="col" className="py-2 pr-3 font-medium">Family size</th>
                {ITEMS.map((name) => (
                  <th key={name} scope="col" className="py-2 pr-3 font-medium">{LABELS[name]} ({UNITS[name]})</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <th scope="row" className="py-3 pr-3 font-medium text-slate-800">Small</th>
                <td className="py-3 pr-3 text-slate-600">1–4</td>
                {ITEMS.map((name) => (
                  <td key={name} className="py-3 pr-3 tabular-nums text-slate-900">{PACKAGES.small[name]}</td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="py-3 pr-3 font-medium text-slate-800">Large</th>
                <td className="py-3 pr-3 text-slate-600">5+</td>
                {ITEMS.map((name) => (
                  <td key={name} className="py-3 pr-3 tabular-nums text-slate-900">{PACKAGES.large[name]}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <form onSubmit={submitCheck} className="mt-6" noValidate>
          <label htmlFor="family-size" className="block text-sm font-medium text-slate-800">
            Family size (1–4 = Small, 5+ = Large)
          </label>
          <div className="mt-2 flex flex-wrap items-start gap-3">
            <input
              id="family-size"
              type="number"
              step={1}
              min={1}
              value={familySize}
              onChange={(e) => setFamilySize(e.target.value)}
              aria-describedby="check-message"
              className="w-32 rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            />
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white transition hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Check package
            </button>
          </div>
        </form>

        <p id="check-message" role="status" aria-live="polite" className="mt-4 min-h-6 text-sm font-medium text-slate-800">
          {check && !check.ok ? check.error : check?.ok ? check.message : ""}
        </p>

        {check?.ok && (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th scope="col" className="py-2 pr-3 font-medium">Item</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Required</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Available</th>
                  <th scope="col" className="py-2 font-medium">Result</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((name) => {
                  const short = check.shortItems.includes(name);
                  return (
                    <tr key={name} className={`border-b border-slate-100 last:border-0 ${short ? "bg-red-50" : ""}`}>
                      <th scope="row" className="py-3 pr-3 font-medium text-slate-800">{LABELS[name]}</th>
                      <td className="py-3 pr-3 tabular-nums text-slate-900">{check.required[name]}</td>
                      <td className="py-3 pr-3 tabular-nums text-slate-900">{check.available[name]}</td>
                      <td className="py-3 font-medium">
                        <span className={short ? "text-red-800" : "text-green-800"}>
                          {short ? "Not enough" : "Enough"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
