import * as fc from "fast-check";
import {
  SimulationService,
  computeFilterStatus,
  computeBlowerStatus,
  tickFilterTankFn,
  tickMotorBlowerFn,
  tickControlValveFn,
  tickDataTagFn,
} from "./simulation.service";

// Feature: nestjs-socket-monitor, Property 1: FilterTank tick clamp invariant
describe("Property 1: FilterTank tick clamp invariant", () => {
  // Validates: Requirements 2.5, 2.6
  it("voltage stays in [40,120] and current stays in [0,1200] after tick", () => {
    fc.assert(
      fc.property(
        fc.record({
          voltage: fc.float({ min: 40, max: 120, noNaN: true }),
          current: fc.float({ min: 0, max: 1200, noNaN: true }),
        }),
        ({ voltage, current }) => {
          const result = tickFilterTankFn({
            label: "Test",
            voltage,
            current,
            status: "chạy",
          });
          return (
            result.voltage >= 40 &&
            result.voltage <= 120 &&
            result.current >= 0 &&
            result.current <= 1200
          );
        },
      ),
      { numRuns: 100 },
    );
  });
});

// Feature: nestjs-socket-monitor, Property 2: FilterTank status correctness
describe("Property 2: FilterTank status correctness", () => {
  // Validates: Requirements 2.7, 2.8
  it("computeFilterStatus returns chạy iff voltage in [60,90]", () => {
    fc.assert(
      fc.property(
        fc.float({ min: -1000, max: 1000, noNaN: true }),
        (voltage) => {
          const status = computeFilterStatus(voltage);
          if (voltage >= 60 && voltage <= 90) return status === "chạy";
          return status === "lỗi";
        },
      ),
      { numRuns: 100 },
    );
  });
});

// Feature: nestjs-socket-monitor, Property 3: MotorBlower tick clamp invariant
describe("Property 3: MotorBlower tick clamp invariant", () => {
  // Validates: Requirements 2.9, 2.10, 2.11
  it("statorTemp, current, bearingTemp stay in range after tick", () => {
    fc.assert(
      fc.property(
        fc.record({
          statorTemp: fc.float({ min: 0, max: 200, noNaN: true }),
          current: fc.float({ min: 0, max: 500, noNaN: true }),
          bearingTemp: fc.float({ min: 0, max: 150, noNaN: true }),
        }),
        ({ statorTemp, current, bearingTemp }) => {
          const result = tickMotorBlowerFn({
            label: "Test",
            statorTemp,
            current,
            bearingTemp,
            status: "running",
          });
          return (
            result.statorTemp >= 0 &&
            result.statorTemp <= 200 &&
            result.current >= 0 &&
            result.current <= 500 &&
            result.bearingTemp >= 0 &&
            result.bearingTemp <= 150
          );
        },
      ),
      { numRuns: 100 },
    );
  });
});

// Feature: nestjs-socket-monitor, Property 4: MotorBlower status correctness
describe("Property 4: MotorBlower status correctness", () => {
  // Validates: Requirements 2.12, 2.13
  it("computeBlowerStatus returns fault iff statorTemp > 85", () => {
    fc.assert(
      fc.property(
        fc.float({ min: -1000, max: 1000, noNaN: true }),
        (statorTemp) => {
          const status = computeBlowerStatus(statorTemp);
          if (statorTemp > 85) return status === "fault";
          return status === "running";
        },
      ),
      { numRuns: 100 },
    );
  });
});

// Feature: nestjs-socket-monitor, Property 5: ControlValve tick clamp invariant
describe("Property 5: ControlValve tick clamp invariant", () => {
  // Validates: Requirements 2.14
  it("openPercent stays in [0,100] after tick", () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 100, noNaN: true }),
        (openPercent) => {
          const result = tickControlValveFn({
            label: "Test",
            mode: "AUTO",
            openPercent,
          });
          return result.openPercent >= 0 && result.openPercent <= 100;
        },
      ),
      { numRuns: 100 },
    );
  });
});

// Feature: nestjs-socket-monitor, Property 6: DataTag tick delta bound
describe("Property 6: DataTag tick delta bound", () => {
  // Validates: Requirements 2.15
  it("|v_new - v| <= 2.5 after tick", () => {
    fc.assert(
      fc.property(fc.float({ min: -1e6, max: 1e6, noNaN: true }), (value) => {
        const result = tickDataTagFn({
          label: "Test",
          value,
          unit: "unit",
          status: "normal",
        });
        return Math.abs(result.value - value) <= 2.5;
      }),
      { numRuns: 100 },
    );
  });
});

// Feature: nestjs-socket-monitor, Property 7: ScadaFrame completeness and structure
describe("Property 7: ScadaFrame completeness and structure", () => {
  // Validates: Requirements 3.2, 3.3
  it("tick() returns ScadaFrame with positive timestamp and exactly 10 devices with id/type/data", () => {
    const service = new SimulationService();
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 100 }), (n) => {
        let frame: ReturnType<typeof service.tick>;
        for (let i = 0; i < n; i++) {
          frame = service.tick();
        }
        frame = service.tick();
        return (
          Number.isInteger(frame.timestamp) &&
          frame.timestamp > 0 &&
          frame.devices.length === 10 &&
          frame.devices.every(
            (d) =>
              typeof d.id === "string" &&
              typeof d.type === "string" &&
              d.data !== undefined,
          )
        );
      }),
      { numRuns: 100 },
    );
  });
});
