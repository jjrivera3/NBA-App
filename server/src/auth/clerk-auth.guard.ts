import { CanActivate, ExecutionContext, Injectable, Logger, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import { verifyToken } from "@clerk/backend";
import type { Env } from "../config/env.js";
import type { AuthedRequest } from "./auth.types.js";
import { IS_PUBLIC } from "./public.decorator.js";

/**
 * Global guard: every route needs a valid Clerk session token
 * (`Authorization: Bearer <token>`, from `getToken()` in the React app)
 * unless it is marked @Public().
 */
@Injectable()
export class ClerkAuthGuard implements CanActivate {
  private readonly logger = new Logger(ClerkAuthGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()]);
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    if (!token) throw new UnauthorizedException("Sign in required");

    const origins = this.config.get("ALLOWED_ORIGINS", { infer: true });
    try {
      const payload = await verifyToken(token, {
        secretKey: this.config.get("CLERK_SECRET_KEY", { infer: true }),
        jwtKey: this.config.get("CLERK_JWT_KEY", { infer: true }),
        // Only accept sessions created on our own site(s).
        authorizedParties: origins.length ? origins : undefined,
      });
      req.auth = { clerkId: payload.sub, sessionId: typeof payload.sid === "string" ? payload.sid : undefined };
      return true;
    } catch (err) {
      this.logger.debug(`Rejected token: ${err instanceof Error ? err.message : String(err)}`);
      throw new UnauthorizedException("Invalid or expired session");
    }
  }
}
