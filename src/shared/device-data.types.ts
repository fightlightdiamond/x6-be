/** Data for esp-filter-tank nodes (Filtr 1–4) */
export interface FilterTankData {
  label: string;
  status: "chạy" | "lỗi";
  voltage: number;
  current: number;
}

/** Data for motor-blower nodes (Ventilátor 1–2) */
export interface MotorBlowerData {
  label: string;
  status: "running" | "fault";
  current: number;
  statorTemp: number;
  bearingTemp: number;
}

/** Data for control-valve nodes */
export interface ControlValveData {
  label: string;
  mode: "AUTO" | "MANUAL";
  openPercent: number;
}

/** Data for data-tag nodes */
export interface DataTagData {
  label: string;
  value: number;
  unit: string;
  status: "normal" | "warning" | "alarm";
}
