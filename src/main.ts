import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

const PORT = 3001;
const CORS_ORIGIN = ["http://127.0.0.1:5555", "http://localhost:5555"];

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);

    app.enableCors({
      origin: CORS_ORIGIN,
      methods: ["GET", "POST"],
      credentials: true,
    });

    await app.listen(PORT);
    console.log(`NestJS Monitor Backend running on port ${PORT}`);
  } catch (err: any) {
    console.error(
      `[NestJS] Failed to start application: ${err?.message ?? err}`,
    );
    if (err?.code === "EADDRINUSE") {
      console.error(
        `[NestJS] Port ${PORT} is already in use. Please free the port and try again.`,
      );
    }
    process.exit(1);
  }
}

bootstrap();
