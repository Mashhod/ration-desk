import Link from "next/link";

export default function Home() {
  return (
    <main className="py-8 sm:py-12">
      <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Welfare desk</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Ration Desk
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
        Register families, confirm eligibility, and keep ration desk records clear and private.
      </p>

      <div className="mt-10 grid gap-4 sm:max-w-md">
        <Link
          href="/families"
          className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-teal-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          <h2 className="text-lg font-semibold text-slate-900 group-hover:text-teal-800">Families</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Register a family, check eligibility, and view saved records with masked CNICs.
          </p>
          <span className="mt-4 inline-block text-sm font-medium text-teal-700">Open Families &rarr;</span>
        </Link>
        <Link
          href="/stock"
          className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-teal-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          <h2 className="text-lg font-semibold text-slate-900 group-hover:text-teal-800">Stock</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            View ration quantities, add supplies, and check packages without changing stock.
          </p>
          <span className="mt-4 inline-block text-sm font-medium text-teal-700">Open Stock &rarr;</span>
        </Link>
        <Link
          href="/distribution"
          className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-teal-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          <h2 className="text-lg font-semibold text-slate-900 group-hover:text-teal-800">Distribution</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Look up a family, confirm eligibility and stock, and record ration handouts with slip numbers.
          </p>
          <span className="mt-4 inline-block text-sm font-medium text-teal-700">Open Distribution &rarr;</span>
        </Link>
        <Link
          href="/monthly-report"
          className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-teal-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          <h2 className="text-lg font-semibold text-slate-900 group-hover:text-teal-800">Monthly Report</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Review monthly totals by area and item, see eligible families not served, and download a CSV report.
          </p>
          <span className="mt-4 inline-block text-sm font-medium text-teal-700">Open Monthly Report &rarr;</span>
        </Link>
      </div>
    </main>
  );
}
