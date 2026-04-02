import type { Config } from "@libsql/client";

const DEFAULT_LOCAL_DATABASE_URL = "file:./prisma/dev.db";

function cleanEnvValue(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function isFileUrl(value: string) {
  return value.startsWith("file:");
}

export function getLocalDatabaseUrl() {
  const localDatabaseUrl = cleanEnvValue(process.env.LOCAL_DATABASE_URL);

  if (localDatabaseUrl && isFileUrl(localDatabaseUrl)) {
    return localDatabaseUrl;
  }

  const databaseUrl = cleanEnvValue(process.env.DATABASE_URL);

  if (databaseUrl && isFileUrl(databaseUrl)) {
    return databaseUrl;
  }

  return DEFAULT_LOCAL_DATABASE_URL;
}

export function getTursoDatabaseUrl() {
  return cleanEnvValue(process.env.TURSO_DATABASE_URL);
}

export function getTursoAuthToken() {
  return cleanEnvValue(process.env.TURSO_AUTH_TOKEN);
}

export function isTursoConfigured() {
  return Boolean(getTursoDatabaseUrl());
}

export function getLibsqlConfig(): Config {
  const tursoDatabaseUrl = getTursoDatabaseUrl();

  if (tursoDatabaseUrl) {
    return {
      url: tursoDatabaseUrl,
      authToken: getTursoAuthToken(),
    };
  }

  return {
    url: getLocalDatabaseUrl(),
  };
}

export function getPrismaCliDatabaseUrl() {
  return getLocalDatabaseUrl();
}
