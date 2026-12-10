import { SetMetadata } from "@nestjs/common";

export const IS_PUBLIC = "isPublic";
export const AUTH_OPTIONAL = "authOptional";

/** Skip sign-in for this route or controller (every route requires it otherwise). */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** Anyone may call this route; a signed-in caller is identified (`@CurrentAuth()` may be undefined). */
export const OptionalAuth = () => SetMetadata(AUTH_OPTIONAL, true);
