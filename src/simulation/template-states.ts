import { DeviceUpdate } from "../shared/types";

type StateMap = Map<string, DeviceUpdate>;

function filterTank(id: string, label: string): DeviceUpdate {
  return {
    id,
    type: "esp-filter-tank",
    data: { label, status: "chạy", voltage: 75, current: 600 } as any,
  };
}

function motorBlower(id: string, label: string): DeviceUpdate {
  return {
    id,
    type: "motor-blower",
    data: {
      label,
      status: "running",
      current: 120,
      statorTemp: 60,
      bearingTemp: 45,
      size: "large",
    } as any,
  };
}

function controlValve(id: string, label: string): DeviceUpdate {
  return {
    id,
    type: "control-valve",
    data: { label, mode: "AUTO", openPercent: 50 } as any,
  };
}

function dataTag(
  id: string,
  label: string,
  value: number,
  unit: string,
): DeviceUpdate {
  return {
    id,
    type: "data-tag",
    data: { label, value, unit, status: "normal" } as any,
  };
}

export function buildTemplateState(templateId: string): StateMap {
  const map: StateMap = new Map();

  const add = (d: DeviceUpdate) => map.set(d.id, d);

  switch (templateId) {
    case "two-stage-full":
    case "odprašení-detail": {
      [1, 2, 3, 4].forEach((i) => add(filterTank(`filtr-${i}`, `Filtr ${i}`)));
      add(motorBlower("vent-1", "Ventilátor 1"));
      add(motorBlower("vent-2", "Ventilátor 2"));
      add(controlValve("valve-1", "Van 1"));
      add(controlValve("valve-2", "Van 2"));
      add(dataTag("tag-temp", "TEMP-01", 65.0, "°C"));
      add(dataTag("tag-pres", "PRES-01", 101.3, "kPa"));
      // template 5 extra nodes
      if (templateId === "odprašení-detail") {
        add(motorBlower("vent-ii", "Vent II"));
        add(controlValve("valve-i-1", "VI-1"));
        add(controlValve("valve-i-2", "VI-2"));
        add(controlValve("valve-i-3", "VI-3"));
        add(dataTag("tag-temp-left", "TEMP", 120, "°C"));
        add(dataTag("tag-pres-left", "PRES", -0.15, "kPa"));
        add(dataTag("tag-curr-ii", "CURR", 12.4, "A"));
        add(dataTag("tag-curr-v1", "CURR", 120, "A"));
        add(dataTag("tag-curr-v2", "CURR", 120, "A"));
      }
      break;
    }

    case "single-stage": {
      [1, 2].forEach((i) => add(filterTank(`filtr-${i}`, `Filtr ${i}`)));
      add(motorBlower("vent-1", "Ventilátor 1"));
      add(controlValve("valve-1", "Van 1"));
      add(dataTag("tag-temp", "TEMP-01", 65.0, "°C"));
      break;
    }

    case "parallel-lines": {
      [1, 2, 3].forEach((i) =>
        add(filterTank(`line-a-filtr-${i}`, `Filtr A${i}`)),
      );
      [1, 2, 3].forEach((i) =>
        add(filterTank(`line-b-filtr-${i}`, `Filtr B${i}`)),
      );
      add(motorBlower("line-a-vent", "Vent A"));
      add(motorBlower("line-b-vent", "Vent B"));
      break;
    }

    case "monitoring-station": {
      add(dataTag("tag-temp-1", "TEMP-01", 65.0, "°C"));
      add(dataTag("tag-temp-2", "TEMP-02", 72.5, "°C"));
      add(dataTag("tag-pres-1", "PRES-01", 101.3, "kPa"));
      add(dataTag("tag-pres-2", "PRES-02", 98.7, "kPa"));
      add(dataTag("tag-curr-1", "CURR-01", 120.0, "A"));
      add(dataTag("tag-volt-1", "VOLT-01", 80.2, "kV"));
      break;
    }

    default: {
      // fallback: two-stage-full
      [1, 2, 3, 4].forEach((i) => add(filterTank(`filtr-${i}`, `Filtr ${i}`)));
      add(motorBlower("vent-1", "Ventilátor 1"));
      add(motorBlower("vent-2", "Ventilátor 2"));
      add(controlValve("valve-1", "Van 1"));
      add(controlValve("valve-2", "Van 2"));
      add(dataTag("tag-temp", "TEMP-01", 65.0, "°C"));
      add(dataTag("tag-pres", "PRES-01", 101.3, "kPa"));
    }
  }

  return map;
}
