import type { ServiceAccount } from 'firebase-admin/app';
import { mkdirSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';

export interface AppConfig {
  http: {
    host: string;
    port: number;
  };
  data: {
    dir: string;
  };
  firebase: {
    serviceAccount: ServiceAccount;
  };
  openrouter: {
    apiKey: string | undefined;
  };
  jwt: {
    secret: string;
    accessTokenExpiresIn: number;
    refreshTokenExpiresInDays: number;
  };
  cookie: {
    secure: boolean;
    sameSite: 'lax';
    domain: string | undefined;
  };
}

export const config = (): { root: AppConfig } => ({
  root: {
    http: {
      host: process.env.HOST || '127.0.0.1',
      port: parseInt(process.env.PORT || '35010', 10),
    },
    data: {
      dir: ensureDataDir(),
    },
    firebase: {
      serviceAccount: ensureFirebaseServiceAccount(),
    },
    openrouter: {
      apiKey: process.env.OPENROUTER_API_KEY || undefined,
    },
    jwt: {
      secret: process.env.JWT_SECRET || 'dev-jwt-secret-change-me',
      accessTokenExpiresIn: 15 * 60,
      refreshTokenExpiresInDays: 365,
    },
    cookie: {
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: 'lax',
      domain: process.env.COOKIE_DOMAIN || undefined,
    },
  },
});

const ensureDataDir = (): string => {
  let dir = join(homedir(), '.milotic');
  if (process.env.DATA_DIR) {
    dir = process.env.DATA_DIR;
  }

  mkdirSync(dir, { recursive: true });

  return dir;
};

const ensureFirebaseServiceAccount = (): ServiceAccount => {
  const serviceAccountAsBase64 = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!serviceAccountAsBase64) {
    throw new Error(`FIREBASE_SERVICE_ACCOUNT is required.`);
  }

  return JSON.parse(
    Buffer.from(serviceAccountAsBase64, 'base64').toString(),
  ) as ServiceAccount;
};
