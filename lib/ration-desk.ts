/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

type DeskState = {
  families: Family[];
};

const CNIC_FORMAT = "42101-1234567-1";
const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/;
const PHONE_PATTERN = /^03\d{9}$/;

function isWholeNumber(value: number): boolean {
  return Number.isInteger(value);
}

function isValidCnic(cnic: string): boolean {
  return CNIC_PATTERN.test(cnic);
}

function isValidPhone(phone: string): boolean {
  return PHONE_PATTERN.test(phone);
}

function isAllowedArea(area: string): area is Area {
  return (AREAS as readonly string[]).includes(area);
}

function getEligibilityStatus(members: number, income: number): Status {
  const incomePerPerson = income / members;
  if (incomePerPerson <= 8000) {
    return "eligible";
  }
  if (incomePerPerson <= 12000) {
    return "review";
  }
  return "not_eligible";
}

function restoreState(saved?: DeskData): DeskState {
  if (!saved || typeof saved !== "object") {
    return { families: [] };
  }

  const maybeState = saved as { families?: unknown };
  if (!Array.isArray(maybeState.families)) {
    return { families: [] };
  }

  const families = maybeState.families.filter((item): item is Family => {
    if (!item || typeof item !== "object") {
      return false;
    }
    const f = item as Partial<Family>;
    return (
      typeof f.name === "string" &&
      typeof f.cnic === "string" &&
      typeof f.phone === "string" &&
      typeof f.area === "string" &&
      typeof f.members === "number" &&
      typeof f.income === "number" &&
      (f.status === "eligible" || f.status === "review" || f.status === "not_eligible")
    );
  });

  return { families: families.map((family) => ({ ...family })) };
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const match = cnic.match(/^(\d{5})-\d{7}-(\d)$/);
  if (!match) {
    return cnic;
  }
  return `${match[1]}-*******-${match[2]}`;
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const state = restoreState(saved);

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      if (typeof input.name !== "string" || input.name.trim() === "") {
        return { ok: false, error: "Head of family name is required." };
      }

      if (typeof input.cnic !== "string" || !isValidCnic(input.cnic)) {
        return {
          ok: false,
          error: `CNIC must match the format ${CNIC_FORMAT}.`,
        };
      }

      if (typeof input.phone !== "string" || !isValidPhone(input.phone)) {
        return {
          ok: false,
          error: "Phone number must be 11 digits and start with 03.",
        };
      }

      if (typeof input.area !== "string" || !isAllowedArea(input.area)) {
        return {
          ok: false,
          error: "Area must be one of Naya Nazimabad, Orangi, Korangi, Lyari, Malir.",
        };
      }

      if (typeof input.members !== "number" || !isWholeNumber(input.members)) {
        return {
          ok: false,
          error: "Number of family members must be a whole number from 1 to 20.",
        };
      }
      if (input.members < 1 || input.members > 20) {
        return {
          ok: false,
          error: "Number of family members must be a whole number from 1 to 20.",
        };
      }

      if (typeof input.income !== "number" || !isWholeNumber(input.income) || input.income < 0) {
        return {
          ok: false,
          error: "Monthly income must be a whole number of rupees (0 or more).",
        };
      }

      if (state.families.some((family) => family.cnic === input.cnic)) {
        return { ok: false, error: "This CNIC is already registered." };
      }

      const status = getEligibilityStatus(input.members, input.income);
      const family: Family = {
        name: input.name,
        cnic: input.cnic,
        phone: input.phone,
        area: input.area,
        members: input.members,
        income: input.income,
        status,
      };

      state.families.push(family);
      return { ok: true, status };
    },

    getFamily(cnic: string): Family | undefined {
      const family = state.families.find((item) => item.cnic === cnic);
      return family ? { ...family } : undefined;
    },

    addStock(_item: string, _quantity: number): Result {
      throw new Error("Not built yet");
    },

    getStock(): Record<Item, number> {
      throw new Error("Not built yet");
    },

    getLowStockItems(): Item[] {
      throw new Error("Not built yet");
    },

    distribute(_cnic: string, _date: string): Result<{ slip: string; package: Record<Item, number> }> {
      throw new Error("Not built yet");
    },

    getMonthlyReport(_month: string): MonthlyReport {
      throw new Error("Not built yet");
    },

    getData(): DeskData {
      return {
        families: state.families.map((family) => ({ ...family })),
      };
    },
  };
}
