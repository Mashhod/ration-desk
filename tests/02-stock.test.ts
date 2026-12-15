import { describe, expect, it } from "vitest";
import {
  ITEMS,
  PACKAGES,
  checkPackage,
  createRationDesk,
  getStockStatus,
  type Item,
} from "@/lib/ration-desk";

// Feature 02: Stock (specs/02-stock/spec.md)
// One test per acceptance criterion (R11-a .. R15-e). Made-up data only.
// checkPackage returns ok:true for a completed check; `enough` is the allow/refuse result.

type Stock = Record<Item, number>;

function stock(values: Partial<Stock> = {}): Stock {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0, ...values };
}

type CheckResult = {
  ok: boolean;
  package: "small" | "large";
  required: Stock;
  available: Stock;
  enough: boolean;
  shortItems: Item[];
  message: string;
};

function check(familySize: number, current: Stock): CheckResult {
  return checkPackage(familySize, current) as CheckResult;
}

function deskWith(values: Partial<Stock>) {
  const desk = createRationDesk();
  for (const item of ITEMS) {
    const quantity = values[item] ?? 0;
    if (quantity > 0) {
      expect(desk.addStock(item, quantity).ok).toBe(true);
    }
  }
  return desk;
}

describe("Feature 02 - Stock", () => {
  describe("R11 - Five items, initial quantity 0", () => {
    it("R11-a: lists exactly flour, rice, sugar, oil, daal", () => {
      const desk = createRationDesk();
      const current = desk.getStock();

      expect(ITEMS).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
      expect(Object.keys(current).sort()).toEqual([...ITEMS].sort());
      expect(Object.keys(current)).toHaveLength(5);
    });

    it("R11-b: every item starts at quantity 0 with no saved data", () => {
      const desk = createRationDesk();

      expect(desk.getStock()).toEqual(stock());
    });

    it("R11-c: all five zero-quantity items show Out of stock", () => {
      const desk = createRationDesk();

      expect(desk.getLowStockItems()).toEqual([...ITEMS]);
      for (const item of ITEMS) {
        expect(getStockStatus(desk.getStock()[item])).toBe("Out of stock");
      }
    });
  });

  describe("R12 - Add stock, whole number above 0, one item at a time", () => {
    it("R12-a: adding 10 to flour at 0 gives 10 and succeeds", () => {
      const desk = createRationDesk();
      const result = desk.addStock("flour", 10);

      expect(result.ok).toBe(true);
      expect(desk.getStock().flour).toBe(10);
    });

    it("R12-b: adding 3 to rice at 5 gives 8", () => {
      const desk = deskWith({ rice: 5 });
      const result = desk.addStock("rice", 3);

      expect(result.ok).toBe(true);
      expect(desk.getStock().rice).toBe(8);
    });

    it("R12-c: adding 0 to sugar at 4 is refused with a clear error and no change", () => {
      const desk = deskWith({ sugar: 4 });
      const before = desk.getStock();
      const result = desk.addStock("sugar", 0);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.length).toBeGreaterThan(0);
        expect(result.error).toMatch(/quantity|whole|positive|greater/i);
      }
      expect(desk.getStock()).toEqual(before);
    });

    it("R12-d: adding -1 to oil at 2 is refused with a clear error and no change", () => {
      const desk = deskWith({ oil: 2 });
      const before = desk.getStock();
      const result = desk.addStock("oil", -1);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.length).toBeGreaterThan(0);
        expect(result.error).toMatch(/quantity|whole|positive|greater/i);
      }
      expect(desk.getStock()).toEqual(before);
    });

    it("R12-e: adding 2.5 to daal at 2 is refused with a clear error and no change", () => {
      const desk = deskWith({ daal: 2 });
      const before = desk.getStock();
      const result = desk.addStock("daal", 2.5);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.length).toBeGreaterThan(0);
        expect(result.error).toMatch(/whole|quantity/i);
      }
      expect(desk.getStock()).toEqual(before);
    });

    it("R12-f: an empty quantity (NaN) is refused and flour stays 10", () => {
      const desk = deskWith({ flour: 10 });
      const before = desk.getStock();
      const result = desk.addStock("flour", Number.NaN);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error.length).toBeGreaterThan(0);
        expect(result.error).toMatch(/quantity|whole|valid/i);
      }
      expect(desk.getStock()).toEqual(before);
    });

    it("R12-g: adding 2 to rice changes only rice, flour stays 10", () => {
      const desk = deskWith({ flour: 10, rice: 5 });
      const result = desk.addStock("rice", 2);

      expect(result.ok).toBe(true);
      expect(desk.getStock()).toEqual(stock({ flour: 10, rice: 7 }));
    });
  });

  describe("R13 - Package sizes and preview/check only", () => {
    it("R13-a: Small package shows Flour 10, Rice 5, Sugar 2, Oil 2, Daal 2", () => {
      expect(PACKAGES.small).toEqual(stock({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }));
    });

    it("R13-b: Large package shows Flour 20, Rice 10, Sugar 4, Oil 4, Daal 4", () => {
      expect(PACKAGES.large).toEqual(stock({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }));
    });

    it("R13-c: family size 1 checks with the Small package", () => {
      const result = check(1, stock({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }));

      expect(result.package).toBe("small");
      expect(result.required).toEqual(PACKAGES.small);
    });

    it("R13-d: family size 4 checks with the Small package", () => {
      const result = check(4, stock({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }));

      expect(result.package).toBe("small");
      expect(result.required).toEqual(PACKAGES.small);
    });

    it("R13-e: family size 5 checks with the Large package", () => {
      const result = check(5, stock({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }));

      expect(result.package).toBe("large");
      expect(result.required).toEqual(PACKAGES.large);
    });

    it("R13-f: family size 12 checks with the Large package", () => {
      const result = check(12, stock({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }));

      expect(result.package).toBe("large");
      expect(result.required).toEqual(PACKAGES.large);
    });

    it("R13-g: exact Large stock reports all items enough and says it can be given", () => {
      const result = check(5, stock({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }));

      expect(result.enough).toBe(true);
      expect(result.shortItems).toEqual([]);
      expect(result.message).toMatch(/can be given|enough/i);
    });

    it("R13-h: checking the Large package leaves stock at 20/10/4/4/4", () => {
      const desk = deskWith({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
      const before = desk.getStock();

      check(5, before);

      expect(before).toEqual(stock({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }));
      expect(desk.getStock()).toEqual(before);
    });
  });

  describe("R14 - Low-stock warning thresholds", () => {
    it("R14-a: quantity 11 has In stock status", () => {
      expect(getStockStatus(11)).toBe("In stock");
    });

    it("R14-b: quantity 10 has Low stock status", () => {
      expect(getStockStatus(10)).toBe("Low stock");
    });

    it("R14-c: quantity 1 has Low stock status", () => {
      expect(getStockStatus(1)).toBe("Low stock");
    });

    it("R14-d: quantity 0 has Out of stock status", () => {
      expect(getStockStatus(0)).toBe("Out of stock");
    });

    it("R14-e: mixed stock gives Low, In, Out, Low, In statuses per item", () => {
      const desk = deskWith({ flour: 10, rice: 20, sugar: 0, oil: 1, daal: 11 });
      const current = desk.getStock();

      expect(getStockStatus(current.flour)).toBe("Low stock");
      expect(getStockStatus(current.rice)).toBe("In stock");
      expect(getStockStatus(current.sugar)).toBe("Out of stock");
      expect(getStockStatus(current.oil)).toBe("Low stock");
      expect(getStockStatus(current.daal)).toBe("In stock");
      expect(desk.getLowStockItems()).toEqual(["flour", "sugar", "oil"]);
    });

    it("R14-f: a low status label includes the text Low stock, not color alone", () => {
      expect(getStockStatus(5)).toContain("Low stock");
    });
  });

  describe("R15 - Stock never below 0", () => {
    it("R15-a: an exactly enough Small package is allowed", () => {
      const result = check(1, stock({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }));

      expect(result.enough).toBe(true);
      expect(result.shortItems).toEqual([]);
    });

    it("R15-b: flour 9 is short so the Small package is refused", () => {
      const result = check(1, stock({ flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 }));

      expect(result.enough).toBe(false);
      expect(result.shortItems).toContain("flour");
      expect(result.message).toMatch(/flour/i);
    });

    it("R15-c: daal 3 is short so the Large package is refused", () => {
      const result = check(5, stock({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 3 }));

      expect(result.enough).toBe(false);
      expect(result.shortItems).toContain("daal");
      expect(result.message).toMatch(/daal/i);
    });

    it("R15-d: zero stock refuses a package and all quantities stay 0", () => {
      const small = check(1, stock());
      const large = check(5, stock());

      expect(small.enough).toBe(false);
      expect(large.enough).toBe(false);
      expect(stock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
    });

    it("R15-e: a refused check changes no item (no partial deduction)", () => {
      const desk = deskWith({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 3 });
      const before = desk.getStock();
      const result = check(5, before);

      expect(result.enough).toBe(false);
      expect(desk.getStock()).toEqual(before);
    });
  });
});
