import { describe, expect, test } from "vitest";
import {
  buildMonthlyReportCsv,
  createRationDesk,
  maskCnic,
  type FamilyInput,
} from "@/lib/ration-desk";

function makeFamily(overrides: Partial<FamilyInput> & Pick<FamilyInput, "cnic">): FamilyInput {
  return {
    name: "Amina Bibi",
    phone: "03001234567",
    area: "Korangi",
    members: 4,
    income: 20000,
    ...overrides,
  };
}

function addStockForPackages(
  desk: ReturnType<typeof createRationDesk>,
  smallCount: number,
  largeCount: number,
) {
  const totals = {
    flour: smallCount * 10 + largeCount * 20,
    rice: smallCount * 5 + largeCount * 10,
    sugar: smallCount * 2 + largeCount * 4,
    oil: smallCount * 2 + largeCount * 4,
    daal: smallCount * 2 + largeCount * 4,
  };
  for (const [item, qty] of Object.entries(totals)) {
    if (qty > 0) {
      const res = desk.addStock(item, qty);
      expect(res.ok).toBe(true);
    }
  }
}

describe("Monthly report (R22-R26)", () => {
  test("R22-a: selected month 2026-12 counts 3 unique families served and ignores 2026-11 records", () => {
    const desk = createRationDesk();

    const families = [
      makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      makeFamily({ name: "Bilal Ahmed", cnic: "42201-7654321-0", area: "Lyari", members: 4, income: 20000 }),
      makeFamily({ name: "Fatima Noor", cnic: "42301-1111111-2", area: "Orangi", members: 4, income: 20000 }),
      makeFamily({ name: "Hassan Ali", cnic: "42401-2222222-3", area: "Malir", members: 4, income: 20000 }),
      makeFamily({ name: "Sadia Parveen", cnic: "42501-3333333-4", area: "Naya Nazimabad", members: 4, income: 20000 }),
    ];
    for (const family of families) {
      expect(desk.registerFamily(family)).toEqual({ ok: true, status: "eligible" });
    }

    addStockForPackages(desk, 5, 0);

    // 2 distribution records in 2026-11
    expect(desk.distribute("42401-2222222-3", "2026-11-10").ok).toBe(true);
    expect(desk.distribute("42501-3333333-4", "2026-11-20").ok).toBe(true);
    // 3 different families in 2026-12
    expect(desk.distribute("42101-1234567-1", "2026-12-01").ok).toBe(true);
    expect(desk.distribute("42201-7654321-0", "2026-12-15").ok).toBe(true);
    expect(desk.distribute("42301-1111111-2", "2026-12-28").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(3);
  });

  test("R22-b: selected month 2026-12 with no 2026-12 distributions returns families served 0", () => {
    const desk = createRationDesk();

    expect(
      desk.registerFamily(
        makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      ),
    ).toEqual({ ok: true, status: "eligible" });
    addStockForPackages(desk, 1, 0);
    expect(desk.distribute("42101-1234567-1", "2026-11-15").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.familiesServed).toBe(0);
  });

  test("R22-c: future month 2027-01 with no records returns families served 0 and empty report data", () => {
    const desk = createRationDesk();

    expect(
      desk.registerFamily(
        makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      ),
    ).toEqual({ ok: true, status: "eligible" });
    addStockForPackages(desk, 1, 0);
    expect(desk.distribute("42101-1234567-1", "2026-12-15").ok).toBe(true);

    const report = desk.getMonthlyReport("2027-01");

    expect(report.familiesServed).toBe(0);
    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 0,
      Korangi: 0,
      Lyari: 0,
      Malir: 0,
    });
    expect(report.stockUsed).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  test("R22-d: switching month picker from 2026-12 to 2026-11 recalculates families served for selected month", () => {
    const desk = createRationDesk();

    const families = [
      makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      makeFamily({ name: "Bilal Ahmed", cnic: "42201-7654321-0", area: "Lyari", members: 4, income: 20000 }),
      makeFamily({ name: "Fatima Noor", cnic: "42301-1111111-2", area: "Orangi", members: 4, income: 20000 }),
    ];
    for (const family of families) {
      expect(desk.registerFamily(family)).toEqual({ ok: true, status: "eligible" });
    }
    addStockForPackages(desk, 4, 0);

    // Same 3 families received in 2026-12, only 1 received in 2026-11
    expect(desk.distribute("42101-1234567-1", "2026-11-10").ok).toBe(true);
    expect(desk.distribute("42101-1234567-1", "2026-12-01").ok).toBe(true);
    expect(desk.distribute("42201-7654321-0", "2026-12-10").ok).toBe(true);
    expect(desk.distribute("42301-1111111-2", "2026-12-20").ok).toBe(true);

    const dec = desk.getMonthlyReport("2026-12");
    const nov = desk.getMonthlyReport("2026-11");

    expect(dec.familiesServed).toBe(3);
    expect(nov.familiesServed).toBe(1);
  });

  test("R23-a: by-area shows all 5 areas with selected-month counts including zeros", () => {
    const desk = createRationDesk();

    const families = [
      makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      makeFamily({ name: "Bilal Ahmed", cnic: "42201-7654321-0", area: "Korangi", members: 4, income: 20000 }),
      makeFamily({ name: "Fatima Noor", cnic: "42301-1111111-2", area: "Lyari", members: 4, income: 20000 }),
    ];
    for (const family of families) {
      expect(desk.registerFamily(family)).toEqual({ ok: true, status: "eligible" });
    }
    addStockForPackages(desk, 3, 0);

    expect(desk.distribute("42101-1234567-1", "2026-12-05").ok).toBe(true);
    expect(desk.distribute("42201-7654321-0", "2026-12-06").ok).toBe(true);
    expect(desk.distribute("42301-1111111-2", "2026-12-07").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 0,
      Korangi: 2,
      Lyari: 1,
      Malir: 0,
    });
  });

  test("R23-b: month with no distributions shows all 5 areas with count 0", () => {
    const desk = createRationDesk();

    const report = desk.getMonthlyReport("2026-12");

    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 0,
      Korangi: 0,
      Lyari: 0,
      Malir: 0,
    });
  });

  test("R23-c: sum of area counts equals families served for selected month", () => {
    const desk = createRationDesk();

    const families = [
      makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      makeFamily({ name: "Bilal Ahmed", cnic: "42201-7654321-0", area: "Korangi", members: 4, income: 20000 }),
      makeFamily({ name: "Fatima Noor", cnic: "42301-1111111-2", area: "Lyari", members: 4, income: 20000 }),
    ];
    for (const family of families) {
      expect(desk.registerFamily(family)).toEqual({ ok: true, status: "eligible" });
    }
    addStockForPackages(desk, 3, 0);
    expect(desk.distribute("42101-1234567-1", "2026-12-05").ok).toBe(true);
    expect(desk.distribute("42201-7654321-0", "2026-12-06").ok).toBe(true);
    expect(desk.distribute("42301-1111111-2", "2026-12-07").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");
    const areaSum = Object.values(report.byArea).reduce((sum, n) => sum + n, 0);

    expect(report.familiesServed).toBe(3);
    expect(areaSum).toBe(report.familiesServed);
  });

  test("R23-d: month boundary includes 2026-12-01 and excludes 2027-01-01 from 2026-12 report", () => {
    const desk = createRationDesk();

    const families = [
      makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      makeFamily({ name: "Bilal Ahmed", cnic: "42201-7654321-0", area: "Lyari", members: 4, income: 20000 }),
    ];
    for (const family of families) {
      expect(desk.registerFamily(family)).toEqual({ ok: true, status: "eligible" });
    }
    addStockForPackages(desk, 2, 0);

    expect(desk.distribute("42101-1234567-1", "2026-12-01").ok).toBe(true);
    expect(desk.distribute("42201-7654321-0", "2027-01-01").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.byArea.Korangi).toBe(1);
    expect(report.byArea.Lyari).toBe(0);
    expect(report.familiesServed).toBe(1);
  });

  test("R24-a: item usage sums 2 Small + 1 Large distributed in selected month", () => {
    const desk = createRationDesk();

    const families = [
      makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      makeFamily({ name: "Bilal Ahmed", cnic: "42201-7654321-0", area: "Lyari", members: 3, income: 15000 }),
      makeFamily({ name: "Fatima Noor", cnic: "42301-1111111-2", area: "Orangi", members: 6, income: 30000 }),
    ];
    for (const family of families) {
      expect(desk.registerFamily(family)).toEqual({ ok: true, status: "eligible" });
    }
    addStockForPackages(desk, 2, 1);

    expect(desk.distribute("42101-1234567-1", "2026-12-05").ok).toBe(true); // small
    expect(desk.distribute("42201-7654321-0", "2026-12-06").ok).toBe(true); // small
    expect(desk.distribute("42301-1111111-2", "2026-12-07").ok).toBe(true); // large

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual({
      flour: 40,
      rice: 20,
      sugar: 8,
      oil: 8,
      daal: 8,
    });
  });

  test("R24-b: month with no distributions shows all 5 item usages as 0", () => {
    const desk = createRationDesk();

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  test("R24-c: item usage includes only selected month distributions, not other months", () => {
    const desk = createRationDesk();

    const families = [
      makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      makeFamily({ name: "Bilal Ahmed", cnic: "42201-7654321-0", area: "Lyari", members: 6, income: 30000 }),
    ];
    for (const family of families) {
      expect(desk.registerFamily(family)).toEqual({ ok: true, status: "eligible" });
    }
    addStockForPackages(desk, 1, 1);

    expect(desk.distribute("42101-1234567-1", "2026-12-05").ok).toBe(true); // small in selected month
    expect(desk.distribute("42201-7654321-0", "2026-11-20").ok).toBe(true); // large in other month

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual({
      flour: 10,
      rice: 5,
      sugar: 2,
      oil: 2,
      daal: 2,
    });
  });

  test("R24-d: item usage uses exact Large package quantities for selected month", () => {
    const desk = createRationDesk();

    expect(
      desk.registerFamily(
        makeFamily({ name: "Fatima Noor", cnic: "42301-1111111-2", area: "Orangi", members: 5, income: 25000 }),
      ),
    ).toEqual({ ok: true, status: "eligible" });
    addStockForPackages(desk, 0, 1);

    expect(desk.distribute("42301-1111111-2", "2026-12-07").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.stockUsed).toEqual({
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 4,
      daal: 4,
    });
  });

  test("R25-a: notServed lists eligible family missing in selected month and excludes served eligible family", () => {
    const desk = createRationDesk();

    expect(
      desk.registerFamily(
        makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      ),
    ).toEqual({ ok: true, status: "eligible" });
    expect(
      desk.registerFamily(
        makeFamily({ name: "Bilal Ahmed", cnic: "42201-7654321-0", area: "Lyari", members: 6, income: 30000 }),
      ),
    ).toEqual({ ok: true, status: "eligible" });
    addStockForPackages(desk, 1, 0);

    expect(desk.distribute("42101-1234567-1", "2026-12-10").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual(["42201-7654321-0"]);
  });

  test("R25-b: notServed excludes review and not-eligible families", () => {
    const desk = createRationDesk();

    // Sana Malik: 9000/1 = 9000 => review
    expect(
      desk.registerFamily(
        makeFamily({ name: "Sana Malik", cnic: "42601-4444444-5", area: "Malir", members: 1, income: 9000 }),
      ),
    ).toEqual({ ok: true, status: "review" });
    // Omar Farooq: 13000/1 = 13000 => not eligible
    expect(
      desk.registerFamily(
        makeFamily({ name: "Omar Farooq", cnic: "42701-5555555-6", area: "Orangi", members: 1, income: 13000 }),
      ),
    ).toEqual({ ok: true, status: "not_eligible" });

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual([]);
  });

  test("R25-c: notServed is empty when all eligible families were served in selected month", () => {
    const desk = createRationDesk();

    expect(
      desk.registerFamily(
        makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      ),
    ).toEqual({ ok: true, status: "eligible" });
    expect(
      desk.registerFamily(
        makeFamily({ name: "Bilal Ahmed", cnic: "42201-7654321-0", area: "Lyari", members: 6, income: 30000 }),
      ),
    ).toEqual({ ok: true, status: "eligible" });
    addStockForPackages(desk, 1, 1);

    expect(desk.distribute("42101-1234567-1", "2026-12-10").ok).toBe(true);
    expect(desk.distribute("42201-7654321-0", "2026-12-11").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual([]);
  });

  test("R25-d: notServed includes exact-8000-per-person eligible family when not served", () => {
    const desk = createRationDesk();

    // Hina Saeed: 24000/3 = exactly 8000 => eligible
    expect(
      desk.registerFamily(
        makeFamily({ name: "Hina Saeed", cnic: "42801-6666666-7", area: "Naya Nazimabad", members: 3, income: 24000 }),
      ),
    ).toEqual({ ok: true, status: "eligible" });

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual(["42801-6666666-7"]);
  });

  test("R25-e: notServed excludes review boundary family above 8000 when not served", () => {
    const desk = createRationDesk();

    // Imran Ali: 24001/3 = 8000 1/3 (> 8000, <= 12000) => review
    expect(
      desk.registerFamily(
        makeFamily({ name: "Imran Ali", cnic: "42901-7777777-8", area: "Malir", members: 3, income: 24001 }),
      ),
    ).toEqual({ ok: true, status: "review" });

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual([]);
  });

  test("R25-f: notServed is empty when there are no eligible families in stored family data", () => {
    const desk = createRationDesk();

    expect(
      desk.registerFamily(
        makeFamily({ name: "Sana Malik", cnic: "42601-4444444-5", area: "Malir", members: 1, income: 9000 }),
      ),
    ).toEqual({ ok: true, status: "review" });
    expect(
      desk.registerFamily(
        makeFamily({ name: "Omar Farooq", cnic: "42701-5555555-6", area: "Orangi", members: 1, income: 13000 }),
      ),
    ).toEqual({ ok: true, status: "not_eligible" });

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual([]);
  });

  test("R25-g: not-served family CNIC is masked as 42101-*******-1 and full CNIC is not shown in masked form", () => {
    const desk = createRationDesk();

    expect(
      desk.registerFamily(
        makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      ),
    ).toEqual({ ok: true, status: "eligible" });

    const report = desk.getMonthlyReport("2026-12");
    expect(report.notServed).toContain("42101-1234567-1");

    // UI must render masked CNIC only (manual smoke in Task 14 also verifies screen output).
    const masked = maskCnic("42101-1234567-1");
    expect(masked).toBe("42101-*******-1");
    expect(masked).not.toContain("1234567");
  });

  test("R25 registration order: notServed preserves registration order when multiple eligible families are missing", () => {
    const desk = createRationDesk();

    const families = [
      makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      makeFamily({ name: "Bilal Ahmed", cnic: "42201-7654321-0", area: "Lyari", members: 6, income: 30000 }),
      makeFamily({ name: "Fatima Noor", cnic: "42301-1111111-2", area: "Orangi", members: 3, income: 15000 }),
    ];
    for (const family of families) {
      expect(desk.registerFamily(family)).toEqual({ ok: true, status: "eligible" });
    }

    const report = desk.getMonthlyReport("2026-12");

    expect(report.notServed).toEqual([
      "42101-1234567-1",
      "42201-7654321-0",
      "42301-1111111-2",
    ]);
  });

  test("R26-a: CSV for selected month contains labeled Summary, By Area, Item Usage, and Eligible Not Served sections", () => {
    const desk = createRationDesk();
    seedR26Data(desk);

    const report = desk.getMonthlyReport("2026-12");
    const csv = buildMonthlyReportCsv(report, "2026-12", [
      { name: "Bilal Ahmed", cnicMasked: "42201-*******-0", area: "Lyari", members: 6, packageSize: "large" },
    ]);

    expect(csv).toContain("Summary");
    expect(csv).toContain("By Area");
    expect(csv).toContain("Item Usage");
    expect(csv).toContain("Eligible Not Served");
    expect(csv).toContain("2026-12");
  });

  test("R26-b: CSV content includes summary totals, all 5 areas including zeros, all 5 item totals with units, and not-served rows", () => {
    const desk = createRationDesk();
    seedR26Data(desk);

    const report = desk.getMonthlyReport("2026-12");
    const csv = buildMonthlyReportCsv(report, "2026-12", [
      { name: "Bilal Ahmed", cnicMasked: "42201-*******-0", area: "Lyari", members: 6, packageSize: "large" },
    ]);

    // Summary
    expect(csv).toContain("2026-12");
    expect(csv).toMatch(/Families served.*3|3.*Families served/i);

    // By Area - all 5 areas including zeros
    expect(csv).toContain("Naya Nazimabad");
    expect(csv).toContain("Orangi");
    expect(csv).toContain("Korangi");
    expect(csv).toContain("Lyari");
    expect(csv).toContain("Malir");
    expect(csv).toMatch(/Naya Nazimabad.*0/);
    expect(csv).toMatch(/Orangi.*0/);
    expect(csv).toMatch(/Korangi.*2/);
    expect(csv).toMatch(/Lyari.*1/);
    expect(csv).toMatch(/Malir.*0/);

    // Item Usage - all 5 items with units
    expect(csv).toMatch(/flour.*40.*kg/i);
    expect(csv).toMatch(/rice.*20.*kg/i);
    expect(csv).toMatch(/sugar.*8.*kg/i);
    expect(csv).toMatch(/oil.*8.*litres?/i);
    expect(csv).toMatch(/daal.*8.*kg/i);

    // Eligible Not Served row
    expect(csv).toContain("Bilal Ahmed");
    expect(csv).toContain("42201-*******-0");
    expect(csv).toContain("Lyari");
    expect(csv).not.toContain("42201-7654321-0");
  });

  test("R26-c: CSV for empty month includes families served 0, all 5 areas 0, and all 5 item usage values 0 with units", () => {
    const desk = createRationDesk();

    const report = desk.getMonthlyReport("2026-12");
    const csv = buildMonthlyReportCsv(report, "2026-12", []);

    expect(csv).toMatch(/Families served.*0|0.*Families served/i);

    expect(csv).toMatch(/Naya Nazimabad.*0/);
    expect(csv).toMatch(/Orangi.*0/);
    expect(csv).toMatch(/Korangi.*0/);
    expect(csv).toMatch(/Lyari.*0/);
    expect(csv).toMatch(/Malir.*0/);

    expect(csv).toMatch(/flour.*0.*kg/i);
    expect(csv).toMatch(/rice.*0.*kg/i);
    expect(csv).toMatch(/sugar.*0.*kg/i);
    expect(csv).toMatch(/oil.*0.*litres?/i);
    expect(csv).toMatch(/daal.*0.*kg/i);
  });

  test("R26-d: generating report and CSV does not change families, stock, distribution, or desk data", () => {
    const desk = createRationDesk();
    seedR26Data(desk);

    const beforeFamilies = JSON.parse(JSON.stringify([
      desk.getFamily("42101-1234567-1"),
      desk.getFamily("42201-7654321-0"),
      desk.getFamily("42301-1111111-2"),
      desk.getFamily("42401-2222222-3"),
    ]));
    const beforeStock = JSON.parse(JSON.stringify(desk.getStock()));
    const beforeHistory = JSON.parse(JSON.stringify(desk.getDistributionHistory()));
    const beforeData = JSON.parse(JSON.stringify(desk.getData()));

    const report = desk.getMonthlyReport("2026-12");
    buildMonthlyReportCsv(report, "2026-12", [
      { name: "Bilal Ahmed", cnicMasked: "42201-*******-0", area: "Lyari", members: 6, packageSize: "large" },
    ]);

    const afterFamilies = [
      desk.getFamily("42101-1234567-1"),
      desk.getFamily("42201-7654321-0"),
      desk.getFamily("42301-1111111-2"),
      desk.getFamily("42401-2222222-3"),
    ];
    expect(afterFamilies).toEqual(beforeFamilies);
    expect(desk.getStock()).toEqual(beforeStock);
    expect(desk.getDistributionHistory()).toEqual(beforeHistory);
    expect(desk.getData()).toEqual(beforeData);
  });
});

describe("Monthly report UI acceptance criteria (data/contract support)", () => {
  test("UI-a: report screen data is available for month picker default/current month, KPIs, by-area, item usage, and not-served sections", () => {
    const desk = createRationDesk();
    seedR26Data(desk);

    const report = desk.getMonthlyReport("2026-12");

    // Data needed by UI-a sections is present in one report call.
    expect(typeof report.familiesServed).toBe("number");
    expect(report.byArea).toHaveProperty("Naya Nazimabad");
    expect(report.byArea).toHaveProperty("Orangi");
    expect(report.byArea).toHaveProperty("Korangi");
    expect(report.byArea).toHaveProperty("Lyari");
    expect(report.byArea).toHaveProperty("Malir");
    expect(report.stockUsed).toHaveProperty("flour");
    expect(report.stockUsed).toHaveProperty("rice");
    expect(report.stockUsed).toHaveProperty("sugar");
    expect(report.stockUsed).toHaveProperty("oil");
    expect(report.stockUsed).toHaveProperty("daal");
    expect(Array.isArray(report.notServed)).toBe(true);
  });

  test("UI-b: future month 2027-01 shows empty state data (0 totals, all 5 areas/items zero, not-served based on eligible families)", () => {
    const desk = createRationDesk();

    expect(
      desk.registerFamily(
        makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
      ),
    ).toEqual({ ok: true, status: "eligible" });

    const report = desk.getMonthlyReport("2027-01");

    expect(report.familiesServed).toBe(0);
    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 0,
      Korangi: 0,
      Lyari: 0,
      Malir: 0,
    });
    expect(report.stockUsed).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
    // Not-served section reflects currently eligible families (not an error/blank section).
    expect(report.notServed).toEqual(["42101-1234567-1"]);
  });

  test("UI-c: report returns all fixed areas/items so mobile layout can render stacked sections without missing fields", () => {
    const desk = createRationDesk();

    const report = desk.getMonthlyReport("2026-12");

    expect(Object.keys(report.byArea)).toEqual([
      "Naya Nazimabad",
      "Orangi",
      "Korangi",
      "Lyari",
      "Malir",
    ]);
    expect(Object.keys(report.stockUsed)).toEqual([
      "flour",
      "rice",
      "sugar",
      "oil",
      "daal",
    ]);
  });

  test("UI-d: not-served display uses masked CNIC 42101-*******-1 only (never full CNIC)", () => {
    const fullCnic = "42101-1234567-1";
    const masked = maskCnic(fullCnic);

    expect(masked).toBe("42101-*******-1");
    expect(masked).not.toBe(fullCnic);
    expect(masked).not.toContain("1234567");
  });
});

function seedR26Data(desk: ReturnType<typeof createRationDesk>) {
  const families = [
    makeFamily({ name: "Ayesha Khan", cnic: "42101-1234567-1", area: "Korangi", members: 4, income: 20000 }),
    makeFamily({ name: "Bilal Ahmed", cnic: "42201-7654321-0", area: "Lyari", members: 6, income: 30000 }),
    makeFamily({ name: "Fatima Noor", cnic: "42301-1111111-2", area: "Korangi", members: 3, income: 15000 }),
    makeFamily({ name: "Nadia Hussain", cnic: "42401-2222222-3", area: "Lyari", members: 5, income: 25000 }),
  ];
  for (const family of families) {
    expect(desk.registerFamily(family)).toEqual({ ok: true, status: "eligible" });
  }

  // Need stock for: 2 small + 1 large in 2026-12, and 1 large in 2026-11 (Bilal is 6 members = large).
  addStockForPackages(desk, 2, 2);

  // 2026-12: 2 Small (Ayesha, Fatima) + 1 Large (Nadia) = 3 families served
  expect(desk.distribute("42101-1234567-1", "2026-12-02").ok).toBe(true);
  expect(desk.distribute("42301-1111111-2", "2026-12-10").ok).toBe(true);
  expect(desk.distribute("42401-2222222-3", "2026-12-18").ok).toBe(true);
  // 2026-11: one distribution (not counted in 2026-12)
  expect(desk.distribute("42201-7654321-0", "2026-11-12").ok).toBe(true);

  // Bilal is eligible but did not receive in 2026-12 (received in 2026-11 only)
}
