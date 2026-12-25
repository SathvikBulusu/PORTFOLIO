/* Shared Redis client for the API routes. The leading underscore stops Vercel
   from turning this file into a route.
   The database is connected in Vercel as "august_stone", so its variables carry
   that prefix. The plain Upstash names also work. */
import { Redis } from "@upstash/redis";

const env = process.env;

export const redis = new Redis({
  url:   env.august_stone_KV_REST_API_URL   || env.UPSTASH_REDIS_REST_URL,
  token: env.august_stone_KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN,
});

/* Preview deployments share the database, so they count under their own keys
   and never change the live numbers. */
export const key = name => `at23:${env.VERCEL_ENV === "production" ? "" : "preview:"}${name}`;
