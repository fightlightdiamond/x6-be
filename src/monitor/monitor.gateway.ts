import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { SimulationService } from "../simulation/simulation.service";

@WebSocketGateway({
  cors: {
    origin: ["http://127.0.0.1:5555", "http://localhost:5555"],
    credentials: true,
  },
  transports: ["websocket", "polling"],
})
export class MonitorGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;

  private activeClients: Set<Socket> = new Set();

  constructor(private readonly simulationService: SimulationService) {}

  afterInit(): void {
    console.log("[Gateway] ✅ Initialized, starting 1500ms tick");
    setInterval(() => this.broadcastTick(), 1500);
  }

  handleConnection(client: Socket): void {
    console.log(`[Gateway] Client connected: ${client.id}`);
    client.emit("scada:frame", this.simulationService.getSnapshot());
  }

  handleDisconnect(client: Socket): void {
    console.log(`[Gateway] Client disconnected: ${client.id}`);
    this.activeClients.delete(client);
  }

  @SubscribeMessage("monitor:start")
  handleStart(client: Socket): void {
    this.activeClients.add(client);
    console.log(
      `[Gateway] monitor:start — activeClients: ${this.activeClients.size}`,
    );
  }

  @SubscribeMessage("monitor:set-template")
  handleSetTemplate(client: Socket, payload: { templateId: string }): void {
    const templateId = payload?.templateId ?? payload;
    console.log(`[Gateway] monitor:set-template: ${templateId}`);
    this.simulationService.setTemplate(templateId as string);
    client.emit("scada:frame", this.simulationService.getSnapshot());
  }

  @SubscribeMessage("monitor:stop")
  handleStop(client: Socket): void {
    this.activeClients.delete(client);
    client.emit("scada:stopped");
    console.log(
      `[Gateway] monitor:stop — activeClients: ${this.activeClients.size}`,
    );
  }

  private broadcastTick(): void {
    if (this.activeClients.size === 0) return;
    const frame = this.simulationService.tick();
    for (const client of this.activeClients) {
      client.emit("scada:frame", frame);
    }
  }
}
