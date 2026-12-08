import { SetMetadata } from "@nestjs/common";

export const IS_PUBLIC = "isPublic";

/** Skip sign-in for this route or controller (every route requires it otherwise). */
export const Public = () => SetMetadata(IS_PUBLIC, true);
