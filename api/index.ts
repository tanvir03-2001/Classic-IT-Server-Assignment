import type { VercelRequest, VercelResponse } from "@vercel/node";
import app from "../src/app";
import { connectDB } from "../src/config/db";

type GlobalWithDb = typeof globalThis & {
  dbPromise?: Promise<void>;
};

const globalWithDb = globalThis as GlobalWithDb;

const isPublicRoute = (url = ""): boolean => {
  const path = url.split("?")[0];
  return path === "/" || path === "/api/health";
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!isPublicRoute(req.url)) {
    if (!globalWithDb.dbPromise) {
      globalWithDb.dbPromise = connectDB();
    }

    await globalWithDb.dbPromise;
  }

  return app(req, res);
}
