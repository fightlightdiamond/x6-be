import { Module } from "@nestjs/common";
import { MonitorGateway } from "./monitor.gateway";
import { SimulationService } from "../simulation/simulation.service";

@Module({
  providers: [MonitorGateway, SimulationService],
})
export class MonitorModule {}
