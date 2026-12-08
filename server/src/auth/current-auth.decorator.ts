import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { AuthContext, AuthedRequest } from "./auth.types.js";

/** The signed-in caller: `@CurrentAuth() auth: AuthContext`. */
export const CurrentAuth = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthContext => {
  const req = ctx.switchToHttp().getRequest<AuthedRequest>();
  return req.auth!;
});
