import {
  SimulationService,
  computeFilterStatus,
  computeBlowerStatus,
} from "./simulation.service";

describe("computeFilterStatus", () => {
  it("returns lỗi for voltage 59.9 (below range)", () => {
    expect(computeFilterStatus(59.9)).toBe("lỗi");
  });

  it("returns chạy for voltage 60 (lower boundary)", () => {
    expect(computeFilterStatus(60)).toBe("chạy");
  });

  it("returns chạy for voltage 75 (mid range)", () => {
    expect(computeFilterStatus(75)).toBe("chạy");
  });

  it("returns chạy for voltage 90 (upper boundary)", () => {
    expect(computeFilterStatus(90)).toBe("chạy");
  });

  it("returns lỗi for voltage 90.1 (above range)", () => {
    expect(computeFilterStatus(90.1)).toBe("lỗi");
  });
});

describe("computeBlowerStatus", () => {
  it("returns running for statorTemp 84.9 (below threshold)", () => {
    expect(computeBlowerStatus(84.9)).toBe("running");
  });

  it("returns running for statorTemp 85 (at threshold)", () => {
    expect(computeBlowerStatus(85)).toBe("running");
  });

  it("returns fault for statorTemp 85.1 (above threshold)", () => {
    expect(computeBlowerStatus(85.1)).toBe("fault");
  });
});

describe("SimulationService.getSnapshot", () => {
  it("returns exactly 10 devices with correct IDs", () => {
    const service = new SimulationService();
    const snapshot = service.getSnapshot();

    expect(snapshot.devices).toHaveLength(10);

    const ids = snapshot.devices.map((d) => d.id);
    expect(ids).toEqual([
      "filtr-1",
      "filtr-2",
      "filtr-3",
      "filtr-4",
      "vent-1",
      "vent-2",
      "van-1",
      "van-2",
      "temp-01",
      "pres-01",
    ]);
  });
});
