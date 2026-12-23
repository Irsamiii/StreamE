import "server-only";
import { env } from "@/utils/env";
import { isEmpty } from "@/utils/helpers";
import { TMDB } from "tmdb-ts";

const token = env.TMDB_ACCESS_TOKEN;

if (isEmpty(token)) console.warn("TMDB is not configured. Set TMDB_ACCESS_TOKEN in .env.local.");

export const tmdb = new TMDB(token);
