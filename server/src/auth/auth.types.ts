import type { Request } from "express";

/** Who made the request, from a verified Clerk session token. */
export interface AuthContext {
  clerkId: string;
  sessionId?: string;
}

export type AuthedRequest = Request & { auth?: AuthContext };
