import cookieParser from "cookie-parser";
import cors from "cors";
import "dotenv/config";
import express from "express";
import { createClient } from "redis";
import connectDB from "./configs/db.js";
import { securityHeaders } from "./middleware/securityHeaders.js";
import userRouter from "./routes/userRouter.js";

const app = express();
const port = process.env.PORT || 4000;

await connectDB();

const redisUrl = process.env.REDIS_URL;
if (!redisUrl) {
  console.log("Missing Redis URL");
  process.exit(1);
}

export const redisClient = createClient({
  url: redisUrl,
});

redisClient
  .connect()
  .then(() => console.log("Redis connected"))
  .catch(console.error);

// Middleware
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ limit: "10kb", extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);
app.use(securityHeaders);

// API Routes
app.get("/", (req, res) => {
  res.send("Mernauth Server is Live");
});
app.use("/api/v1", userRouter);

app.listen(port, () => {
  console.log(`Mernauth Server listening at http://localhost:${port}`);
});
