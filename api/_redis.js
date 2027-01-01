/* Shared Redis client for the API routes. The leading underscore stops Vercel
   from turning this file into a route.
   A database added in Vercel sets the KV_ names. The august_stone_ names belong
   to an older database and are only used when there is nothing newer. */
import { Redis } from "@upstash/redis";

const env = process.env;

export const redis = new Redis({
  url:   env.KV_REST_API_URL   || env.UPSTASH_REDIS_REST_URL   || env.august_stone_KV_REST_API_URL,
  token: env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN || env.august_stone_KV_REST_API_TOKEN,
});

/* Preview deployments share the database, so they count under their own keys
   and never change the live numbers. */
export const key = name => `at23:${env.VERCEL_ENV === "production" ? "" : "preview:"}${name}`;
