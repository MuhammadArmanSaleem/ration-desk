import { describe, expect, it } from "vitest";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type FamilyInput,
  type Result,
  type Status,
} from "@/lib/ration-desk";

const CNIC = "42101-1111111-1";

function valid(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Rashid Ali",
    cnic: CNIC,
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 20000,
    ...overrides,
  };
}

function expectRefused(result: Result<{ status: Status }>) {
  expect(result.ok).toBe(false);
  if (result.ok) throw new Error("expected the registration to be refused");
  expect(typeof result.error).toBe("string");
  expect(result.error.length).toBeGreaterThan(0);
}

describe("Feature 1: Families", () => {
  it("R1-a: a valid family is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(valid());
    expect(result).toMatchObject({ ok: true, status: "eligible" });
    expect(desk.getFamily(CNIC)).toMatchObject({ name: "Rashid Ali" });
  });

  it("R1-b: an empty name is refused and nothing is saved", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ name: "" })));
    expect(desk.getFamily(CNIC)).toBeUndefined();
  });

  it("R1-c: a name of only spaces is refused and nothing is saved", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ name: "   " })));
    expect(desk.getFamily(CNIC)).toBeUndefined();
  });

  it("R2-a: a valid CNIC is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(valid({ cnic: "42101-1234567-1" }));
    expect(result.ok).toBe(true);
    expect(desk.getFamily("42101-1234567-1")).toBeDefined();
  });

  it("R2-b: a 4-digit first part is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const cnic = "4210-1234567-1";
    expectRefused(desk.registerFamily(valid({ cnic })));
    expect(desk.getFamily(cnic)).toBeUndefined();
  });

  it("R2-c: a 6-digit middle part is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const cnic = "42101-123456-1";
    expectRefused(desk.registerFamily(valid({ cnic })));
    expect(desk.getFamily(cnic)).toBeUndefined();
  });

  it("R2-d: a 2-digit last part is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const cnic = "42101-1234567-12";
    expectRefused(desk.registerFamily(valid({ cnic })));
    expect(desk.getFamily(cnic)).toBeUndefined();
  });

  it("R2-e: a CNIC with spaces is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const cnic = "42101 1234567 1";
    expectRefused(desk.registerFamily(valid({ cnic })));
    expect(desk.getFamily(cnic)).toBeUndefined();
  });

  it("R2-f: a CNIC with a letter is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const cnic = "42101-1234567-A";
    expectRefused(desk.registerFamily(valid({ cnic })));
    expect(desk.getFamily(cnic)).toBeUndefined();
  });

  it("R3-a: a valid phone is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(valid({ phone: "03001234567" }));
    expect(result.ok).toBe(true);
  });

  it("R3-b: a 10-digit phone is refused and nothing is saved", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ phone: "0300123456" })));
    expect(desk.getFamily(CNIC)).toBeUndefined();
  });

  it("R3-c: a phone not starting with 03 is refused and nothing is saved", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ phone: "04001234567" })));
    expect(desk.getFamily(CNIC)).toBeUndefined();
  });

  it("R3-d: a phone with a dash is refused and nothing is saved", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ phone: "0300-1234567" })));
    expect(desk.getFamily(CNIC)).toBeUndefined();
  });

  it("R3-e: a 12-digit phone is refused and nothing is saved", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ phone: "030012345678" })));
    expect(desk.getFamily(CNIC)).toBeUndefined();
  });

  it("R4-a: each of the five areas is accepted", () => {
    for (const area of AREAS) {
      const desk = createRationDesk();
      const result = desk.registerFamily(valid({ area }));
      expect(result.ok, `area ${area} should be accepted`).toBe(true);
    }
  });

  it("R4-b: an unknown area is refused and nothing is saved", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ area: "Saddar" })));
    expect(desk.getFamily(CNIC)).toBeUndefined();
  });

  it("R5-a: 1 member is accepted", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(valid({ members: 1 })).ok).toBe(true);
  });

  it("R5-b: 20 members is accepted", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(valid({ members: 20 })).ok).toBe(true);
  });

  it("R5-c: 0 members is refused and nothing is saved", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ members: 0 })));
    expect(desk.getFamily(CNIC)).toBeUndefined();
  });

  it("R5-d: 21 members is refused and nothing is saved", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ members: 21 })));
    expect(desk.getFamily(CNIC)).toBeUndefined();
  });

  it("R5-e: 2.5 members is refused and nothing is saved", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ members: 2.5 })));
    expect(desk.getFamily(CNIC)).toBeUndefined();
  });

  it("R6-a: income 0 is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(valid({ income: 0 }));
    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R6-b: income 40000 is accepted", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(valid({ income: 40000 })).ok).toBe(true);
  });

  it("R6-c: income -1 is refused and nothing is saved", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ income: -1 })));
    expect(desk.getFamily(CNIC)).toBeUndefined();
  });

  it("R6-d: income 40000.50 is refused and nothing is saved", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ income: 40000.5 })));
    expect(desk.getFamily(CNIC)).toBeUndefined();
  });

  it("R7-a: a duplicate CNIC is refused and the first family stays", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(valid({ name: "Rashid Ali" })).ok).toBe(true);
    expectRefused(
      desk.registerFamily(
        valid({ name: "Someone Else", phone: "03111234567" }),
      ),
    );
    expect(desk.getFamily(CNIC)).toMatchObject({
      name: "Rashid Ali",
      phone: "03001234567",
    });
  });

  it("R8-a: exactly 8000 per person is eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(valid({ members: 5, income: 40000 }));
    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R8-b: exactly 8000 with 1 member is eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(valid({ members: 1, income: 8000 }));
    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R8-c: 8001 per person is review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(valid({ members: 1, income: 8001 }));
    expect(result).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-d: exactly 12000 per person is review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(valid({ members: 5, income: 60000 }));
    expect(result).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-e: 12001 per person is not eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(valid({ members: 1, income: 12001 }));
    expect(result).toMatchObject({ ok: true, status: "not_eligible" });
  });

  it("R8-f: 13333.33 per person is not eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(valid({ members: 3, income: 40000 }));
    expect(result).toMatchObject({ ok: true, status: "not_eligible" });
  });

  it("R9-a: a CNIC is masked", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R9-b: another CNIC is masked", () => {
    expect(maskCnic("12345-7654321-9")).toBe("12345-*******-9");
  });

  it("R9-c: a masked CNIC never contains the middle digits", () => {
    expect(maskCnic("42101-1234567-1")).not.toContain("1234567");
  });

  it("R10-a: an invalid phone returns a clear error and saves nothing", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ phone: "12345" })));
    expect(desk.getFamily(CNIC)).toBeUndefined();
  });

  it("R10-b: an invalid CNIC returns a clear error and saves nothing", () => {
    const desk = createRationDesk();
    const cnic = "not-a-cnic";
    expectRefused(desk.registerFamily(valid({ cnic })));
    expect(desk.getFamily(cnic)).toBeUndefined();
  });

  it("R10-c: a failed attempt does not reserve the CNIC", () => {
    const desk = createRationDesk();
    expectRefused(desk.registerFamily(valid({ phone: "0300" })));
    const result = desk.registerFamily(valid({ phone: "03001234567" }));
    expect(result.ok).toBe(true);
    expect(desk.getFamily(CNIC)).toBeDefined();
  });
});
