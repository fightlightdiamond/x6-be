export interface DeviceUpdate {
  id: string;
  type: string; // 'esp-filter-tank' | 'motor-blower' | 'control-valve' | 'data-tag'
  data: Record<string, unknown>;
}

export interface ScadaFrame {
  timestamp: number; // Date.now()
  devices: DeviceUpdate[];
}
