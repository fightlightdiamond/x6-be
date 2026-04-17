import { Injectable } from "@nestjs/common";
import { DeviceUpdate, ScadaFrame } from "../shared/types";
import {
  FilterTankData,
  MotorBlowerData,
  ControlValveData,
  DataTagData,
} from "../shared/device-data.types";
import { buildTemplateState } from "./template-states";

// --- Pure helpers ---

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function randomDelta(max: number): number {
  return (Math.random() * 2 - 1) * max;
}

// --- Exported pure status functions ---

export function computeFilterStatus(voltage: number): "chạy" | "lỗi" {
  return voltage >= 60 && voltage <= 90 ? "chạy" : "lỗi";
}

export function computeBlowerStatus(statorTemp: number): "running" | "fault" {
  return statorTemp > 85 ? "fault" : "running";
}

// --- Exported standalone tick functions (for testing) ---

export function tickFilterTankFn(data: FilterTankData): FilterTankData {
  const newVoltage = clamp(data.voltage + randomDelta(2), 40, 120);
  const newCurrent = clamp(data.current + randomDelta(50), 0, 1200);
  return {
    ...data,
    voltage: newVoltage,
    current: newCurrent,
    status: computeFilterStatus(newVoltage),
  };
}

export function tickMotorBlowerFn(data: MotorBlowerData): MotorBlowerData {
  const newStatorTemp = clamp(data.statorTemp + randomDelta(3), 0, 200);
  const newCurrent = clamp(data.current + randomDelta(5), 0, 500);
  const newBearingTemp = clamp(data.bearingTemp + randomDelta(2), 0, 150);
  return {
    ...data,
    statorTemp: newStatorTemp,
    current: newCurrent,
    bearingTemp: newBearingTemp,
    status: computeBlowerStatus(newStatorTemp),
  };
}

export function tickControlValveFn(data: ControlValveData): ControlValveData {
  return {
    ...data,
    openPercent: clamp(data.openPercent + randomDelta(5), 0, 100),
  };
}

export function tickDataTagFn(data: DataTagData): DataTagData {
  return {
    ...data,
    value: data.value + randomDelta(2.5),
  };
}

// --- Service ---

@Injectable()
export class SimulationService {
  private state: Map<string, DeviceUpdate> = new Map([
    [
      "filtr-1",
      {
        id: "filtr-1",
        type: "esp-filter-tank",
        data: {
          label: "Filtr 1",
          voltage: 75,
          current: 600,
          status: "chạy",
        } as unknown as Record<string, unknown>,
      },
    ],
    [
      "filtr-2",
      {
        id: "filtr-2",
        type: "esp-filter-tank",
        data: {
          label: "Filtr 2",
          voltage: 75,
          current: 600,
          status: "chạy",
        } as unknown as Record<string, unknown>,
      },
    ],
    [
      "filtr-3",
      {
        id: "filtr-3",
        type: "esp-filter-tank",
        data: {
          label: "Filtr 3",
          voltage: 75,
          current: 600,
          status: "chạy",
        } as unknown as Record<string, unknown>,
      },
    ],
    [
      "filtr-4",
      {
        id: "filtr-4",
        type: "esp-filter-tank",
        data: {
          label: "Filtr 4",
          voltage: 75,
          current: 600,
          status: "chạy",
        } as unknown as Record<string, unknown>,
      },
    ],
    [
      "vent-1",
      {
        id: "vent-1",
        type: "motor-blower",
        data: {
          label: "Ventilátor 1",
          current: 120,
          statorTemp: 60,
          bearingTemp: 45,
          status: "running",
        } as unknown as Record<string, unknown>,
      },
    ],
    [
      "vent-2",
      {
        id: "vent-2",
        type: "motor-blower",
        data: {
          label: "Ventilátor 2",
          current: 120,
          statorTemp: 60,
          bearingTemp: 45,
          status: "running",
        } as unknown as Record<string, unknown>,
      },
    ],
    [
      "valve-1",
      {
        id: "valve-1",
        type: "control-valve",
        data: {
          label: "Van 1",
          mode: "AUTO",
          openPercent: 50,
        } as unknown as Record<string, unknown>,
      },
    ],
    [
      "valve-2",
      {
        id: "valve-2",
        type: "control-valve",
        data: {
          label: "Van 2",
          mode: "AUTO",
          openPercent: 50,
        } as unknown as Record<string, unknown>,
      },
    ],
    [
      "tag-temp",
      {
        id: "tag-temp",
        type: "data-tag",
        data: {
          label: "TEMP-01",
          value: 65.0,
          unit: "°C",
          status: "normal",
        } as unknown as Record<string, unknown>,
      },
    ],
    [
      "tag-pres",
      {
        id: "tag-pres",
        type: "data-tag",
        data: {
          label: "PRES-01",
          value: 101.3,
          unit: "kPa",
          status: "normal",
        } as unknown as Record<string, unknown>,
      },
    ],
  ]);

  private tickFilterTank(data: FilterTankData): FilterTankData {
    const newVoltage = clamp(data.voltage + randomDelta(2), 40, 120);
    const newCurrent = clamp(data.current + randomDelta(50), 0, 1200);
    return {
      ...data,
      voltage: newVoltage,
      current: newCurrent,
      status: computeFilterStatus(newVoltage),
    };
  }

  private tickMotorBlower(data: MotorBlowerData): MotorBlowerData {
    const newStatorTemp = clamp(data.statorTemp + randomDelta(3), 0, 200);
    const newCurrent = clamp(data.current + randomDelta(5), 0, 500);
    const newBearingTemp = clamp(data.bearingTemp + randomDelta(2), 0, 150);
    return {
      ...data,
      statorTemp: newStatorTemp,
      current: newCurrent,
      bearingTemp: newBearingTemp,
      status: computeBlowerStatus(newStatorTemp),
    };
  }

  private tickControlValve(data: ControlValveData): ControlValveData {
    return {
      ...data,
      openPercent: clamp(data.openPercent + randomDelta(5), 0, 100),
    };
  }

  private tickDataTag(data: DataTagData): DataTagData {
    return {
      ...data,
      value: data.value + randomDelta(2.5),
    };
  }

  tick(): ScadaFrame {
    for (const [id, device] of this.state) {
      let newData: Record<string, unknown>;
      switch (device.type) {
        case "esp-filter-tank":
          newData = this.tickFilterTank(
            device.data as unknown as FilterTankData,
          ) as unknown as Record<string, unknown>;
          break;
        case "motor-blower":
          newData = this.tickMotorBlower(
            device.data as unknown as MotorBlowerData,
          ) as unknown as Record<string, unknown>;
          break;
        case "control-valve":
          newData = this.tickControlValve(
            device.data as unknown as ControlValveData,
          ) as unknown as Record<string, unknown>;
          break;
        case "data-tag":
          newData = this.tickDataTag(
            device.data as unknown as DataTagData,
          ) as unknown as Record<string, unknown>;
          break;
        default:
          newData = device.data;
      }
      this.state.set(id, { ...device, data: newData });
    }
    return this.buildFrame();
  }

  getSnapshot(): ScadaFrame {
    return this.buildFrame();
  }

  setTemplate(templateId: string): void {
    console.log(`[SimulationService] Switching to template: ${templateId}`);
    this.state = buildTemplateState(templateId);
  }

  private buildFrame(): ScadaFrame {
    return {
      timestamp: Date.now(),
      devices: Array.from(this.state.values()),
    };
  }
}
