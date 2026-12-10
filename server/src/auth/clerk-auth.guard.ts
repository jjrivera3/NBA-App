import { CanActivate, ExecutionContext, Injectable, Logger, ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import { verifyToken } from "@clerk/backend";
import { accountsEnabled, type Env } from "../config/env.js";
import type { AuthedRequest } from "./auth.types.js";
import { AUTH_OPTIONAL, IS_PUBLIC } from "./public.decorator.js";

/**
 * Global guard: every route needs a valid Clerk session token
 * (`Authorization: Bearer <token>`, from `getToken()` in the React app)
 * unless it is marked @Public(). Until the database and Clerk are configured,
 * those routes answer 503.
 */
@Injectable()
export class ClerkAuthGuard implements CanActivate {
  private readonly logger = new Logger(ClerkAuthGuard.name);

  private readonly enabled: boolean;

  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService<Env, true>,
  ) {
    this.enabled = accountsEnabled({
      DATABASE_URL: config.get("DATABASE_URL", { infer: true }),
      CLERK_SECRET_KEY: config.get("CLERK_SECRET_KEY", { infer: true }),
      CLERK_JWT_KEY: config.get("CLERK_JWT_KEY", { infer: true }),
    });
  }

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()]);
    if (isPublic) return true;
    if (!this.enabled) throw new ServiceUnavailableException("Accounts aren't set up yet");
    const optional = this.reflector.getAllAndOverride<boolean>(AUTH_OPTIONAL, [ctx.getHandler(), ctx.getClass()]);

    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    if (!token) {
      if (optional) return true;
      throw new UnauthorizedException("Sign in required");
    }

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
      if (optional) return true; // treated as signed out
      throw new UnauthorizedException("Invalid or expired session");
    }
  }
}
