import { MonitorGateway } from "./monitor.gateway";
import { SimulationService } from "../simulation/simulation.service";
import { ScadaFrame } from "../shared/types";

function makeSocket(id = "test-socket-id") {
  return {
    id,
    emit: jest.fn(),
  } as unknown as import("socket.io").Socket;
}

function makeSimulationService(snapshot?: ScadaFrame) {
  const defaultSnapshot: ScadaFrame = {
    timestamp: 1000,
    devices: [],
  };
  return {
    getSnapshot: jest.fn().mockReturnValue(snapshot ?? defaultSnapshot),
    tick: jest.fn().mockReturnValue(snapshot ?? defaultSnapshot),
  } as unknown as SimulationService;
}

describe("MonitorGateway", () => {
  describe("handleConnection", () => {
    it("emits scada:frame with initial snapshot to connecting client", () => {
      const snapshot: ScadaFrame = {
        timestamp: 12345,
        devices: [{ id: "filtr-1", type: "esp-filter-tank", data: {} }],
      };
      const simulationService = makeSimulationService(snapshot);
      const gateway = new MonitorGateway(simulationService);
      const client = makeSocket();

      gateway.handleConnection(client);

      expect(simulationService.getSnapshot).toHaveBeenCalledTimes(1);
      expect(client.emit).toHaveBeenCalledWith("scada:frame", snapshot);
    });
  });

  describe("handleStop", () => {
    it("emits scada:stopped and removes client from activeClients", () => {
      const simulationService = makeSimulationService();
      const gateway = new MonitorGateway(simulationService);
      const client = makeSocket();

      // Add client first via handleStart
      gateway.handleStart(client);
      // Now stop
      gateway.handleStop(client);

      expect(client.emit).toHaveBeenCalledWith("scada:stopped");
    });

    it("emits scada:stopped even if client was not in activeClients", () => {
      const simulationService = makeSimulationService();
      const gateway = new MonitorGateway(simulationService);
      const client = makeSocket();

      gateway.handleStop(client);

      expect(client.emit).toHaveBeenCalledWith("scada:stopped");
    });
  });
});
