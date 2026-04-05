import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { Request, Response } from 'express';

const ANONYMOUS_ALLOWANCE = 5;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
const COOKIE_NAME = 'milotic_anon';

interface SessionData {
  count: number;
  createdAt: number;
}

@Injectable()
export class AnonymousUsageService {
  private sessions = new Map<string, SessionData>();

  constructor() {
    setInterval(() => this.cleanup(), CLEANUP_INTERVAL_MS);
  }

  resolveSessionId(req: Request, res: Response): string {
    const existing = req.cookies?.[COOKIE_NAME];
    if (existing && typeof existing === 'string') return existing;

    const sessionId = randomUUID();
    res.cookie(COOKIE_NAME, sessionId, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: SESSION_TTL_MS,
    });
    return sessionId;
  }

  consume(sessionId: string): { success: boolean; remaining: number } {
    const session = this.getSession(sessionId);

    if (session.count >= ANONYMOUS_ALLOWANCE) {
      return { success: false, remaining: 0 };
    }

    session.count += 1;
    this.sessions.set(sessionId, session);

    return {
      success: true,
      remaining: ANONYMOUS_ALLOWANCE - session.count,
    };
  }

  getRemaining(sessionId: string): { remaining: number; total: number } {
    const session = this.getSession(sessionId);
    return {
      remaining: Math.max(0, ANONYMOUS_ALLOWANCE - session.count),
      total: ANONYMOUS_ALLOWANCE,
    };
  }

  private getSession(sessionId: string): SessionData {
    const existing = this.sessions.get(sessionId);

    if (existing && Date.now() - existing.createdAt < SESSION_TTL_MS) {
      return existing;
    }

    const session = { count: 0, createdAt: Date.now() };
    this.sessions.set(sessionId, session);
    return session;
  }

  private cleanup() {
    const now = Date.now();
    for (const [key, session] of this.sessions.entries()) {
      if (now - session.createdAt >= SESSION_TTL_MS) {
        this.sessions.delete(key);
      }
    }
  }
}
