import mongoose from "mongoose";
import { app } from "./app.js";
import { env } from "./config/env.js";
mongoose
  .connect(env.MONGODB_URI)
  .then(() =>
    app.listen(env.PORT, () =>
      console.log(`HopeBridge API listening on ${env.PORT}`),
    ),
  )
  .catch((error) => {
    console.error("Database connection failed", error);
    process.exit(1);
  });
