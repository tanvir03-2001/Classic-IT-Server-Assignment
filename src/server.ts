import app from "./app";
import { connectDB } from "./config/db";
import { ensureDefaultUsers } from "./config/ensureDefaultUsers";
import { env } from "./config/env";

const startServer = async () => {
  await connectDB();
  await ensureDefaultUsers();

  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
};

startServer();
