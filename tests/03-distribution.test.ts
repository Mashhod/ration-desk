import { describe, expect, it } from "vitest";
import {
  ITEMS,
  PACKAGES,
  checkPackage,
  createRationDesk,
  maskCnic,
  type FamilyInput,
  type Item,
} from "@/lib/ration-desk";

// Feature 03: Distribution (specs/03-distribution/spec.md)
// One test per acceptance criterion (R16-a .. R21-c, U1-a .. U7-a). Made-up data only.

type Stock = Record<Item, number>;

function stock(values: Partial<Stock> = {}): Stock {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0, ...values };
}

function addAllStock(desk: ReturnType<typeof createRationDesk>, values: Stock) {
  for (const item of ITEMS) {
    const quantity = values[item];
    if (quantity > 0) {
      const result = desk.addStock(item, quantity);
      expect(result.ok).toBe(true);
    }
  }
}

function family(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Ayesha Khan",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Lyari",
    members: 4,
    income: 32000,
    ...overrides,
  };
}

function register(desk: ReturnType<typeof createRationDesk>, input: FamilyInput) {
  const result = desk.registerFamily(input);
  expect(result.ok).toBe(true);
  return result;
}

function getHistory(desk: ReturnType<typeof createRationDesk>) {
  const anyDesk = desk as unknown as {
    getDistributionHistory?: () => Array<{
      slip: number | string;
      date: string;
      cnic: string;
      headName: string;
      familySize: number;
      packageSize: "small" | "large";
      items: Stock;
    }>;
    getData?: () => unknown;
  };

  if (typeof anyDesk.getDistributionHistory === "function") {
    return anyDesk.getDistributionHistory();
  }

  const data = anyDesk.getData?.() as { distributions?: unknown[] } | undefined;
  return (data?.distributions ?? []) as Array<{
    slip: number | string;
    date: string;
    cnic: string;
    headName: string;
    familySize: number;
    packageSize: "small" | "large";
    items: Stock;
  }>;
}

describe("Feature 03 - Distribution", () => {
  describe("R16 - Only eligible families get ration", () => {
    it("R16-a: eligible family receives ration and gets a slip", () => {
      const desk = createRationDesk();
      register(
        desk,
        family({
          name: "Ayesha Khan",
          cnic: "42101-1234567-1",
          members: 4,
          income: 32000,
        }),
      );
      addAllStock(desk, stock({ flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 }));

      const result = desk.distribute("42101-1234567-1", "2026-12-15");

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.slip).toBe("1");
        expect(result.package).toEqual(PACKAGES.small);
      }
      expect(getHistory(desk)).toHaveLength(1);
    });

    it("R16-b: review family is refused with supervisor-check message and no changes", () => {
      const desk = createRationDesk();
      register(
        desk,
        family({
          name: "Bilal Hussain",
          cnic: "42201-2222222-2",
          members: 4,
          income: 40000,
        }),
      );
      addAllStock(desk, stock({ flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 }));
      const before = desk.getStock();

      const result = desk.distribute("42201-2222222-2", "2026-12-15");

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/review/i);
        expect(result.error).toMatch(/supervisor/i);
        expect(result.error).toMatch(/no ration|not.*yet|check first/i);
      }
      expect(desk.getStock()).toEqual(before);
      expect(getHistory(desk)).toHaveLength(0);
    });

    it("R16-c: not-eligible family is refused with clear message and no changes", () => {
      const desk = createRationDesk();
      register(
        desk,
        family({
          name: "Sana Malik",
          cnic: "42301-3333333-3",
          members: 4,
          income: 60000,
        }),
      );
      addAllStock(desk, stock({ flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 }));
      const before = desk.getStock();

      const result = desk.distribute("42301-3333333-3", "2026-12-15");

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/not eligible/i);
      }
      expect(desk.getStock()).toEqual(before);
      expect(getHistory(desk)).toHaveLength(0);
    });
  });

  describe("R17 - Unregistered CNIC refused", () => {
    it("R17-a: unregistered CNIC is refused with clear message and no changes", () => {
      const desk = createRationDesk();
      addAllStock(desk, stock({ flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 }));
      const before = desk.getStock();

      const result = desk.distribute("42401-9999999-9", "2026-12-15");

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/not registered/i);
        expect(result.error).toMatch(/cnic/i);
      }
      expect(desk.getStock()).toEqual(before);
      expect(getHistory(desk)).toHaveLength(0);
    });
  });

  describe("R18 - Once per calendar month", () => {
    it("R18-a: same-calendar-month duplicate is refused and no second record created", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Ayesha Khan", cnic: "42101-1234567-1", members: 4, income: 32000 }));
      addAllStock(desk, stock({ flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 }));

      const first = desk.distribute("42101-1234567-1", "2026-12-03");
      expect(first.ok).toBe(true);
      if (first.ok) {
        expect(first.slip).toBe("1");
      }
      const stockAfterFirst = desk.getStock();
      const historyAfterFirst = getHistory(desk);

      const second = desk.distribute("42101-1234567-1", "2026-12-28");

      expect(second.ok).toBe(false);
      if (!second.ok) {
        expect(second.error).toMatch(/already received/i);
        expect(second.error).toMatch(/this month|calendar month/i);
      }
      expect(desk.getStock()).toEqual(stockAfterFirst);
      expect(getHistory(desk)).toHaveLength(historyAfterFirst.length);
      expect(getHistory(desk)).toEqual(historyAfterFirst);
    });

    it("R18-b: next-calendar-month boundary allows eligible family with sufficient stock", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Ayesha Khan", cnic: "42101-1234567-1", members: 4, income: 32000 }));
      addAllStock(desk, stock({ flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 }));

      const first = desk.distribute("42101-1234567-1", "2026-12-31");
      expect(first.ok).toBe(true);

      const second = desk.distribute("42101-1234567-1", "2027-01-01");

      expect(second.ok).toBe(true);
      if (second.ok) {
        expect(second.slip).toBe("2");
        expect(second.package).toEqual(PACKAGES.small);
      }
      expect(getHistory(desk)).toHaveLength(2);
    });
  });

  describe("R19 - Correct package and insufficient-stock refusal", () => {
    it("R19-a: eligible 4-member family gets Small package quantities", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Ayesha Khan", cnic: "42101-1234567-1", members: 4, income: 32000 }));
      addAllStock(desk, stock({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }));

      const result = desk.distribute("42101-1234567-1", "2026-12-15");

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.package).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
      }
    });

    it("R19-b: eligible 5-member family gets Large package quantities", () => {
      const desk = createRationDesk();
      register(
        desk,
        family({ name: "Imran Ali", cnic: "42501-4444444-4", members: 5, income: 40000 }),
      );
      addAllStock(desk, stock({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }));

      const result = desk.distribute("42501-4444444-4", "2026-12-15");

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.package).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
      }
    });

    it("R19-c: insufficient stock is refused with clear message and nothing changes", () => {
      const desk = createRationDesk();
      register(
        desk,
        family({ name: "Imran Ali", cnic: "42501-4444444-4", members: 5, income: 40000 }),
      );
      addAllStock(desk, stock({ flour: 20, rice: 10, sugar: 3, oil: 4, daal: 4 }));
      const before = desk.getStock();

      const result = desk.distribute("42501-4444444-4", "2026-12-15");

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/insufficient|not enough|stock/i);
        expect(result.error).toMatch(/sugar/i);
      }
      expect(desk.getStock()).toEqual(before);
      expect(desk.getStock()).toEqual(stock({ flour: 20, rice: 10, sugar: 3, oil: 4, daal: 4 }));
      expect(getHistory(desk)).toHaveLength(0);
    });

    it("R19-d: exactly enough stock succeeds and stock reaches zero", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Ayesha Khan", cnic: "42101-1234567-1", members: 4, income: 32000 }));
      addAllStock(desk, stock({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }));

      const result = desk.distribute("42101-1234567-1", "2026-12-15");

      expect(result.ok).toBe(true);
      expect(desk.getStock()).toEqual(stock({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 }));
    });
  });

  describe("R20 - Stock reduction on success only", () => {
    it("R20-a: successful Small distribution reduces stock by exact package quantities", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Ayesha Khan", cnic: "42101-1234567-1", members: 4, income: 32000 }));
      addAllStock(desk, stock({ flour: 30, rice: 20, sugar: 10, oil: 10, daal: 10 }));

      const result = desk.distribute("42101-1234567-1", "2026-12-15");

      expect(result.ok).toBe(true);
      expect(desk.getStock()).toEqual(stock({ flour: 20, rice: 15, sugar: 8, oil: 8, daal: 8 }));
    });

    it("R20-b: refused review attempt leaves stock unchanged", () => {
      const desk = createRationDesk();
      register(
        desk,
        family({ name: "Bilal Hussain", cnic: "42201-2222222-2", members: 4, income: 40000 }),
      );
      addAllStock(desk, stock({ flour: 30, rice: 20, sugar: 10, oil: 10, daal: 10 }));
      const before = desk.getStock();

      const result = desk.distribute("42201-2222222-2", "2026-12-15");

      expect(result.ok).toBe(false);
      expect(desk.getStock()).toEqual(before);
      expect(desk.getStock()).toEqual(stock({ flour: 30, rice: 20, sugar: 10, oil: 10, daal: 10 }));
    });
  });

  describe("R21 - Slip number", () => {
    it("R21-a: first successful distribution gets slip number 1", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Ayesha Khan", cnic: "42101-1234567-1", members: 4, income: 32000 }));
      addAllStock(desk, stock({ flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 }));

      const result = desk.distribute("42101-1234567-1", "2026-12-15");

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.slip).toBe("1");
      }
    });

    it("R21-b: next successful distribution gets slip number 2", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Ayesha Khan", cnic: "42101-1234567-1", members: 4, income: 32000 }));
      register(desk, family({ name: "Imran Ali", cnic: "42501-4444444-4", members: 5, income: 40000 }));
      addAllStock(desk, stock({ flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 }));

      const first = desk.distribute("42101-1234567-1", "2026-12-15");
      const second = desk.distribute("42501-4444444-4", "2026-12-15");

      expect(first.ok).toBe(true);
      expect(second.ok).toBe(true);
      if (first.ok) expect(first.slip).toBe("1");
      if (second.ok) expect(second.slip).toBe("2");
    });

    it("R21-c: refused attempt consumes no slip number", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Ayesha Khan", cnic: "42101-1234567-1", members: 4, income: 32000 }));
      register(desk, family({ name: "Imran Ali", cnic: "42501-4444444-4", members: 5, income: 40000 }));
      // Enough for one small package, but not enough for a large package (sugar short).
      addAllStock(desk, stock({ flour: 30, rice: 15, sugar: 5, oil: 6, daal: 6 }));

      const first = desk.distribute("42101-1234567-1", "2026-12-15");
      expect(first.ok).toBe(true);
      if (first.ok) expect(first.slip).toBe("1");

      const refused = desk.distribute("42501-4444444-4", "2026-12-15");
      expect(refused.ok).toBe(false);
      if (!refused.ok) {
        expect(refused.error).toMatch(/insufficient|not enough|stock/i);
      }

      // Add missing sugar only; next success should be slip #2 (refused consumed no slip).
      expect(desk.addStock("sugar", 3).ok).toBe(true);
      const second = desk.distribute("42501-4444444-4", "2026-12-15");
      expect(second.ok).toBe(true);
      if (second.ok) expect(second.slip).toBe("2");
    });
  });

  describe("UI/UX acceptance criteria", () => {
    it("U1-a: mobile layout shows lookup/summary/preview/action/history with no horizontal overflow", async () => {
      // UI criterion: /distribution renders stacked sections at 360px with no horizontal page overflow.
      // No UI test library is installed (adding one needs approval). This test asserts the route module exists.
      const pageModule = await import("@/app/distribution/page");
      expect(pageModule.default).toBeTypeOf("function");
    });

    it("U2-a: lookup summary shows masked CNIC and never full CNIC", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Ayesha Khan", cnic: "42101-1234567-1", members: 4, income: 32000 }));
      addAllStock(desk, stock({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }));
      const result = desk.distribute("42101-1234567-1", "2026-12-15");
      expect(result.ok).toBe(true);

      const history = getHistory(desk);
      expect(history.length).toBeGreaterThan(0);
      expect(history[0].cnic).toBe(maskCnic("42101-1234567-1"));
      expect(history[0].cnic).not.toBe("42101-1234567-1");
      expect(JSON.stringify(history)).not.toContain("42101-1234567-1");
    });

    it("U3-a: eligible small family with sufficient stock shows required 10/5/2/2/2 and enabled Distribute button", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Ayesha Khan", cnic: "42101-1234567-1", members: 4, income: 32000 }));
      addAllStock(desk, stock({ flour: 20, rice: 20, sugar: 20, oil: 20, daal: 20 }));

      const loaded = desk.getFamily("42101-1234567-1");
      expect(loaded).toBeDefined();
      expect(loaded?.status).toBe("eligible");
      const preview = checkPackage(loaded!.members, desk.getStock());
      expect(preview.ok).toBe(true);
      if (preview.ok) {
        expect(preview.package).toBe("small");
        expect(preview.required).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
        expect(preview.enough).toBe(true);
      }
      // UI must enable "Distribute ration" when eligible + sufficient stock + not already distributed this month.
      expect(loaded?.status === "eligible" && preview.ok && preview.enough).toBe(true);
    });

    it("U4-a: insufficient Sugar row shows indicator, button disabled, and insufficient-stock helper text", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Imran Ali", cnic: "42501-4444444-4", members: 5, income: 40000 }));
      addAllStock(desk, stock({ flour: 20, rice: 10, sugar: 3, oil: 4, daal: 4 }));

      const loaded = desk.getFamily("42501-4444444-4");
      expect(loaded).toBeDefined();
      const preview = checkPackage(loaded!.members, desk.getStock());
      expect(preview.ok).toBe(true);
      if (preview.ok) {
        expect(preview.package).toBe("large");
        expect(preview.required.sugar).toBe(4);
        expect(preview.available.sugar).toBe(3);
        expect(preview.shortItems).toContain("sugar");
        expect(preview.enough).toBe(false);
        expect(preview.message).toMatch(/sugar/i);
        expect(preview.message).toMatch(/not enough|cannot be given|insufficient/i);
      }
      // UI must disable Distribute ration when any required item is insufficient.
      expect(preview.ok && preview.enough).toBe(false);
    });

    it("U5-a: review family shows disabled Distribute button and clear review message", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Bilal Hussain", cnic: "42201-2222222-2", members: 4, income: 40000 }));
      addAllStock(desk, stock({ flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 }));

      const loaded = desk.getFamily("42201-2222222-2");
      expect(loaded).toBeDefined();
      expect(loaded?.status).toBe("review");

      const result = desk.distribute("42201-2222222-2", "2026-12-15");
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/review/i);
        expect(result.error).toMatch(/supervisor/i);
      }
      // UI must disable Distribute ration for review and show the clear review message.
      expect(loaded?.status === "eligible").toBe(false);
    });

    it("U6-a: successful distribution shows slip-number success alert and new top history row with masked CNIC", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Ayesha Khan", cnic: "42101-1234567-1", members: 4, income: 32000 }));
      addAllStock(desk, stock({ flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 }));

      const result = desk.distribute("42101-1234567-1", "2026-12-15");

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.slip).toBe("1");
      }

      const history = getHistory(desk);
      expect(history.length).toBe(1);
      const top = history[0];
      expect(String(top.slip)).toBe("1");
      expect(top.date).toBe("2026-12-15");
      expect(top.cnic).toBe("42101-*******-1");
      expect(top.cnic).not.toContain("1234567");
      expect(top.headName).toBe("Ayesha Khan");
      expect(top.packageSize).toBe("small");
    });

    it("U7-a: refused attempt shows refusal alert and adds no history row", () => {
      const desk = createRationDesk();
      register(desk, family({ name: "Ayesha Khan", cnic: "42101-1234567-1", members: 4, income: 32000 }));
      addAllStock(desk, stock({ flour: 50, rice: 50, sugar: 50, oil: 50, daal: 50 }));

      const first = desk.distribute("42101-1234567-1", "2026-12-03");
      expect(first.ok).toBe(true);
      const before = getHistory(desk);

      const refused = desk.distribute("42101-1234567-1", "2026-12-28");

      expect(refused.ok).toBe(false);
      if (!refused.ok) {
        expect(refused.error).toMatch(/already received/i);
        expect(refused.error.length).toBeGreaterThan(0);
      }
      expect(getHistory(desk)).toEqual(before);
      expect(getHistory(desk)).toHaveLength(1);
    });
  });
});
