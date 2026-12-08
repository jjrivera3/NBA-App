import { Module } from "@nestjs/common";
import { LiveSocketServer } from "./live-socket.server.js";
import { TopicManager } from "./topics.js";

/** Live scores and box scores: polled upstream once, pushed to every client. */
@Module({
  providers: [TopicManager, LiveSocketServer],
  exports: [TopicManager, LiveSocketServer],
})
export class LiveModule {}
