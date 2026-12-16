"use client";

import { useMemo, useState } from "react";
import {
  AREAS,
  ITEMS,
  buildMonthlyReportCsv,
  createRationDesk,
  maskCnic,
  type Area,
  type Item,
  type MonthlyReportNotServedRow,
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

function currentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

function isValidMonth(value: string): boolean {
  return /^\d{4}-\d{2}$/.test(value);
}

function packageSizeForMembers(members: number): "small" | "large" {
  return members >= 5 ? "large" : "small";
}

export default function MonthlyReportPage() {
  const [selectedMonth, setSelectedMonth] = useState(currentMonth());
  const [downloading, setDownloading] = useState(false);
  const [monthError, setMonthError] = useState<string | null>(null);

  const report = useMemo(() => {
    if (!isValidMonth(selectedMonth)) return null;
    return desk.getMonthlyReport(selectedMonth);
  }, [selectedMonth]);

  const notServedRows: MonthlyReportNotServedRow[] = useMemo(() => {
    if (!report) return [];
    return report.notServed
      .map((cnic) => {
        const family = desk.getFamily(cnic);
        if (!family) return null;
        return {
          name: family.name,
          cnicMasked: maskCnic(family.cnic),
          area: family.area,
          members: family.members,
          packageSize: packageSizeForMembers(family.members),
        };
      })
      .filter((row): row is MonthlyReportNotServedRow => row !== null);
  }, [report]);

  function handleMonthChange(value: string) {
    setSelectedMonth(value);
    if (!value) {
      setMonthError("Select a month to view the report.");
      return;
    }
    if (!isValidMonth(value)) {
      setMonthError("Month must be in YYYY-MM format.");
      return;
    }
    setMonthError(null);
  }

  function handleDownload() {
    if (!report || !isValidMonth(selectedMonth) || downloading) return;
    setDownloading(true);
    try {
      const csv = buildMonthlyReportCsv(report, selectedMonth, notServedRows);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `ration-report-${selectedMonth}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  const hasNoDistributions =
    !!report && report.familiesServed === 0 && Object.values(report.stockUsed).every((v) => v === 0);

  const eligibleFamiliesCount = useMemo(() => {
    const data = desk.getData() as { families?: Array<{ status?: string }> } | undefined;
    const families = data?.families ?? [];
    return families.filter((family) => family.status === "eligible").length;
  }, [report, selectedMonth]);

  const noEligibleFamilies = !!report && report.notServed.length === 0 && eligibleFamiliesCount === 0;

  return (
    <main className="py-8 sm:py-12">
      <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Welfare desk</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Monthly Report</h1>
      <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
        Select a month to see distribution totals.
      </p>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="report-controls-heading">
        <h2 id="report-controls-heading" className="sr-only">Report controls</h2>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-xs">
            <label htmlFor="report-month" className="block text-sm font-medium text-slate-700">
              Report month
            </label>
            <input
              id="report-month"
              name="report-month"
              type="month"
              value={selectedMonth}
              onChange={(e) => handleMonthChange(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <p className="mt-1 text-xs text-slate-500">Use YYYY-MM. Default is the current month.</p>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!report || !isValidMonth(selectedMonth) || downloading}
            className="inline-flex items-center justify-center rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            {downloading ? "Downloading..." : "Download CSV"}
          </button>
        </div>

        {monthError ? (
          <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {monthError}
          </p>
        ) : null}
      </section>

      {!report ? (
        <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
          Select a valid month to see the report.
        </p>
      ) : (
        <>
          {hasNoDistributions ? (
            <p className="mt-6 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700" role="status">
              No distributions were recorded for {selectedMonth}. Showing zeros and current eligible-family status.
            </p>
          ) : null}

          <section className="mt-6" aria-labelledby="summary-heading">
            <h2 id="summary-heading" className="text-xl font-semibold text-slate-900">Summary</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">Families served</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{report.familiesServed}</p>
                <p className="mt-1 text-sm text-slate-600">Unique families in {selectedMonth}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">Eligible not served</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{report.notServed.length}</p>
                <p className="mt-1 text-sm text-slate-600">Currently eligible families still missing</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">Selected month</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{selectedMonth}</p>
                <p className="mt-1 text-sm text-slate-600">Calendar month (YYYY-MM)</p>
              </div>
            </div>
          </section>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="by-area-heading">
              <h2 id="by-area-heading" className="text-xl font-semibold text-slate-900">By Area</h2>
              <p className="mt-1 text-sm text-slate-600">All areas are shown, including areas with 0.</p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[20rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th scope="col" className="py-2 pr-3 font-medium">Area</th>
                      <th scope="col" className="py-2 font-medium">Families served</th>
                    </tr>
                  </thead>
                  <tbody>
                    {AREAS.map((area: Area) => (
                      <tr key={area} className="border-b border-slate-100 last:border-0">
                        <th scope="row" className="py-3 pr-3 font-medium text-slate-800">{area}</th>
                        <td className="py-3 text-slate-700">{report.byArea[area] ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="item-usage-heading">
              <h2 id="item-usage-heading" className="text-xl font-semibold text-slate-900">Item Usage</h2>
              <p className="mt-1 text-sm text-slate-600">Total quantity distributed in the selected month (not remaining stock).</p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[20rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th scope="col" className="py-2 pr-3 font-medium">Item</th>
                      <th scope="col" className="py-2 pr-3 font-medium">Quantity used</th>
                      <th scope="col" className="py-2 font-medium">Unit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ITEMS.map((item: Item) => (
                      <tr key={item} className="border-b border-slate-100 last:border-0">
                        <th scope="row" className="py-3 pr-3 font-medium text-slate-800">{LABELS[item]}</th>
                        <td className="py-3 pr-3 text-slate-700">{report.stockUsed[item] ?? 0}</td>
                        <td className="py-3 text-slate-700">{UNITS[item]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="not-served-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 id="not-served-heading" className="text-xl font-semibold text-slate-900">Eligible Families Not Served</h2>
                <p className="mt-1 text-sm text-slate-600">Currently eligible families with no distribution record in {selectedMonth}.</p>
              </div>
              <p className="text-sm text-slate-500">Count: {report.notServed.length}</p>
            </div>

            {report.notServed.length === 0 ? (
              <p className="mt-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800" role="status">
                {noEligibleFamilies ? "No eligible families" : "All eligible families were served this month"}
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[44rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th scope="col" className="py-2 pr-3 font-medium">Head of family</th>
                      <th scope="col" className="py-2 pr-3 font-medium">CNIC</th>
                      <th scope="col" className="py-2 pr-3 font-medium">Area</th>
                      <th scope="col" className="py-2 pr-3 font-medium">Members</th>
                      <th scope="col" className="py-2 font-medium">Package size</th>
                    </tr>
                  </thead>
                  <tbody>
                    {notServedRows.map((row) => (
                      <tr key={`${row.cnicMasked}-${row.name}`} className="border-b border-slate-100 last:border-0">
                        <td className="py-3 pr-3 font-medium text-slate-800">{row.name}</td>
                        <td className="py-3 pr-3 font-mono text-slate-700">{row.cnicMasked}</td>
                        <td className="py-3 pr-3 text-slate-700">{row.area}</td>
                        <td className="py-3 pr-3 text-slate-700">{row.members}</td>
                        <td className="py-3 text-slate-700">{row.packageSize === "small" ? "Small (1-4)" : "Large (5+)"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
