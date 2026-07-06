import path from "path";
import { env } from "../config/env";

export const getUploadsPath = (): string =>
  env.isVercel ? "/tmp/uploads" : path.join(__dirname, "../../uploads");
