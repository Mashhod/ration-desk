import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic, type FamilyInput } from "@/lib/ration-desk";

// Feature 01: Families (specs/01-families/spec.md)
// One test per acceptance criterion. Made-up data only.

function validInput(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Amina Bibi",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Lyari",
    members: 4,
    income: 20000,
    ...overrides,
  };
}

function countFamilies(data: unknown): number {
  const d = data as { families?: unknown[] };
  return Array.isArray(d.families) ? d.families.length : 0;
}

describe("Feature 01 - Families", () => {
  describe("R1 - Head of family name required", () => {
    it("R1-a: registers family when head of family name is present", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ name: "Amina Bibi" }));

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.status).toBe("eligible");
      }
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Amina Bibi");
    });

    it("R1-b: rejects missing/empty head of family name and saves nothing", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ name: "" }));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/name/i);
        expect(result.error.length).toBeGreaterThan(0);
      }
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });

  describe("R2 - CNIC format", () => {
    it("R2-a: accepts CNIC in 42101-1234567-1 format", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ cnic: "42101-1234567-1" }));

      expect(result.ok).toBe(true);
      expect(desk.getFamily("42101-1234567-1")).toBeDefined();
    });

    it("R2-b: rejects CNIC missing dashes", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ cnic: "4210112345671" }));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/cnic/i);
        expect(result.error).toMatch(/42101-1234567-1/);
      }
      expect(desk.getFamily("4210112345671")).toBeUndefined();
    });

    it("R2-c: rejects CNIC with wrong digit groups", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ cnic: "4210-1234567-1" }));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/cnic/i);
        expect(result.error).toMatch(/42101-1234567-1/);
      }
      expect(desk.getFamily("4210-1234567-1")).toBeUndefined();
    });
  });

  describe("R3 - Phone format (11 digits, starts with 03)", () => {
    it("R3-a: accepts phone 03001234567 (11 digits, starts with 03)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ phone: "03001234567" }));

      expect(result.ok).toBe(true);
    });

    it("R3-b: rejects phone just below length limit (10 digits)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ phone: "0300123456" }));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/phone/i);
        expect(result.error).toMatch(/11/);
        expect(result.error).toMatch(/03/);
      }
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R3-c: accepts phone at length limit (11 digits)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ phone: "03999888777" }));

      expect(result.ok).toBe(true);
    });

    it("R3-d: rejects phone just above length limit (12 digits)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ phone: "030012345678" }));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/phone/i);
        expect(result.error).toMatch(/11/);
        expect(result.error).toMatch(/03/);
      }
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R3-e: rejects phone that does not start with 03", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ phone: "04123456789" }));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/phone/i);
        expect(result.error).toMatch(/03/);
      }
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });

  describe("R4 - Area must be in allowed list", () => {
    it("R4-a: accepts allowed area Korangi", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ area: "Korangi" }));

      expect(result.ok).toBe(true);
      expect(desk.getFamily("42101-1234567-1")?.area).toBe("Korangi");
    });

    it("R4-b: rejects area not in allowed list", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ area: "Saddar" }));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/area/i);
        expect(result.error).toMatch(/Naya Nazimabad/);
        expect(result.error).toMatch(/Orangi/);
        expect(result.error).toMatch(/Korangi/);
        expect(result.error).toMatch(/Lyari/);
        expect(result.error).toMatch(/Malir/);
      }
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });

  describe("R5 - Family members (whole number, 1 to 20)", () => {
    it("R5-a: rejects members just below lower limit (0)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ members: 0 }));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/member/i);
        expect(result.error).toMatch(/1/);
        expect(result.error).toMatch(/20/);
      }
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R5-b: accepts members at lower limit (1)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ members: 1 }));

      expect(result.ok).toBe(true);
    });

    it("R5-c: accepts members just above lower limit (2)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ members: 2 }));

      expect(result.ok).toBe(true);
    });

    it("R5-d: accepts members just below upper limit (19)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ members: 19 }));

      expect(result.ok).toBe(true);
    });

    it("R5-e: accepts members at upper limit (20)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ members: 20 }));

      expect(result.ok).toBe(true);
    });

    it("R5-f: rejects members just above upper limit (21)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ members: 21 }));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/member/i);
        expect(result.error).toMatch(/1/);
        expect(result.error).toMatch(/20/);
      }
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R5-g: rejects non-whole-number members (2.5)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ members: 2.5 }));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/member/i);
        expect(result.error).toMatch(/whole/i);
      }
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });

  describe("R6 - Monthly income (whole number of rupees)", () => {
    it("R6-a: accepts monthly income at lower boundary (0)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ income: 0 }));

      expect(result.ok).toBe(true);
    });

    it("R6-b: rejects monthly income just below lower boundary (-1)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ income: -1 }));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/income/i);
        expect(result.error).toMatch(/whole/i);
      }
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R6-c: accepts monthly income just above lower boundary (1)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ income: 1 }));

      expect(result.ok).toBe(true);
    });

    it("R6-d: rejects non-whole-number monthly income (15000.50)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ income: 15000.5 }));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/income/i);
        expect(result.error).toMatch(/whole/i);
      }
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });

  describe("R7 - CNIC cannot be registered twice", () => {
    it("R7-a: rejects duplicate CNIC and saves nothing", () => {
      const desk = createRationDesk();
      const first = desk.registerFamily(
        validInput({ name: "Amina Bibi", cnic: "42101-1234567-1" }),
      );
      expect(first.ok).toBe(true);

      const second = desk.registerFamily(
        validInput({ name: "Sana Khan", cnic: "42101-1234567-1" }),
      );

      expect(second.ok).toBe(false);
      if (!second.ok) {
        expect(second.error).toMatch(/cnic/i);
        expect(second.error).toMatch(/already|registered|duplicate/i);
      }
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Amina Bibi");
      expect(countFamilies(desk.getData())).toBe(1);
    });

    it("R7-b: accepts a different CNIC when another family is already registered", () => {
      const desk = createRationDesk();
      const first = desk.registerFamily(
        validInput({ name: "Amina Bibi", cnic: "42101-1234567-1" }),
      );
      expect(first.ok).toBe(true);

      const second = desk.registerFamily(
        validInput({ name: "Sana Khan", cnic: "42101-7654321-2" }),
      );

      expect(second.ok).toBe(true);
      expect(desk.getFamily("42101-1234567-1")).toBeDefined();
      expect(desk.getFamily("42101-7654321-2")).toBeDefined();
    });
  });

  describe("R8 - Eligibility by income per person", () => {
    // NOTE: Spec section 7 records "roundoff" requested but rounding method
    // is not yet clarified. These tests follow the current written acceptance
    // criteria (R8-a..g) as stated in specs/01-families/spec.md.

    it("R8-a: marks eligible at 8000 per person boundary (24000/3)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ income: 24000, members: 3 }));

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.status).toBe("eligible");
      }
    });

    it("R8-b: marks eligible just below 8000 boundary (23999/3)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ income: 23999, members: 3 }));

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.status).toBe("eligible");
      }
    });

    it("R8-c: marks review just above 8000 boundary (24001/3)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ income: 24001, members: 3 }));

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.status).toBe("review");
      }
    });

    it("R8-d: marks review at 12000 per person boundary (36000/3)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ income: 36000, members: 3 }));

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.status).toBe("review");
      }
    });

    it("R8-e: marks review just below 12000 boundary (35999/3)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ income: 35999, members: 3 }));

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.status).toBe("review");
      }
    });

    it("R8-f: marks not eligible just above 12000 boundary (36001/3)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ income: 36001, members: 3 }));

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.status).toBe("not_eligible");
      }
    });

    it("R8-g: marks eligible when income is 0 (0/4)", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ income: 0, members: 4 }));

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.status).toBe("eligible");
      }
    });
  });

  describe("R9 - CNIC masking on screen", () => {
    it("R9-a: masks CNIC 42101-1234567-1 as 42101-*******-1", () => {
      expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
    });

    it("R9-b: masks CNIC 35202-7654321-9 as 35202-*******-9", () => {
      expect(maskCnic("35202-7654321-9")).toBe("35202-*******-9");
    });
  });

  describe("R10 - Invalid input saves nothing and shows a clear message", () => {
    it("R10-a: invalid input saves nothing and returns clear error", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ phone: "12345" }));

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/phone/i);
        expect(result.error.length).toBeGreaterThan(0);
      }
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
      expect(countFamilies(desk.getData())).toBe(0);
    });

    it("R10-b: duplicate CNIC does not change registered family count", () => {
      const desk = createRationDesk();
      const first = desk.registerFamily(
        validInput({ name: "Amina Bibi", cnic: "42101-1234567-1" }),
      );
      const second = desk.registerFamily(
        validInput({ name: "Sana Khan", cnic: "42101-7654321-2" }),
      );
      expect(first.ok).toBe(true);
      expect(second.ok).toBe(true);
      expect(countFamilies(desk.getData())).toBe(2);

      const duplicate = desk.registerFamily(
        validInput({ name: "Farah Noor", cnic: "42101-1234567-1" }),
      );

      expect(duplicate.ok).toBe(false);
      if (!duplicate.ok) {
        expect(duplicate.error).toMatch(/cnic/i);
      }
      expect(countFamilies(desk.getData())).toBe(2);
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Amina Bibi");
      expect(desk.getFamily("42101-7654321-2")?.name).toBe("Sana Khan");
    });

    it("R10-c: multiple invalid fields save nothing and return clear error", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(
        validInput({ members: 25, area: "Saddar" }),
      );

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(typeof result.error).toBe("string");
        expect(result.error.length).toBeGreaterThan(0);
        expect(result.error).toMatch(/member|area/i);
      }
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
      expect(countFamilies(desk.getData())).toBe(0);
    });
  });
});
