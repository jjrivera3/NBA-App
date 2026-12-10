import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./auth/auth.module.js";
import { validateEnv } from "./config/env.js";
import { HealthModule } from "./health/health.module.js";
import { LiveModule } from "./live/live.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { RunsModule } from "./runs/runs.module.js";
import { UsersModule } from "./users/users.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true, validate: validateEnv }),
    PrismaModule,
    AuthModule,
    LiveModule,
    HealthModule,
    UsersModule,
    RunsModule,
  ],
})
export class AppModule {}
