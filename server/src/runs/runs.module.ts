import { Module } from "@nestjs/common";
import { LiveModule } from "../live/live.module.js";
import { UsersModule } from "../users/users.module.js";
import { RatingsService } from "./ratings.service.js";
import { RunScorer } from "./run-scorer.service.js";
import { RunsController } from "./runs.controller.js";
import { RunsService } from "./runs.service.js";
import { SlateService } from "./slate.service.js";

/** Run It: challenges between two fives, scored from the night's box scores. */
@Module({
  imports: [LiveModule, UsersModule],
  controllers: [RunsController],
  providers: [RunsService, RatingsService, SlateService, RunScorer],
})
export class RunsModule {}
