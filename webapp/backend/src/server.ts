import "dotenv/config";
import http from "node:http";
import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { authRouter } from "./routes/auth.js";
import { challengesRouter } from "./routes/challenges.js";
import { countryGuessRouter } from "./routes/countryGuess.js";
import { leaderboardRouter } from "./routes/leaderboard.js";
import { questionsRouter } from "./routes/questions.js";
import { geojsonRouter } from "./routes/geojson.js";
import { presetsRouter } from "./routes/presets.js";
import { createQuizRouter } from "./routes/quizzes.js";
import { usersRouter } from "./routes/users.js";
import { initializeSockets } from "./sockets.js";

const port = Number(process.env.PORT ?? 8080);

const app = express();
const server = http.createServer(app);
const io = initializeSockets(server);

app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:3000" }));
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/questions", questionsRouter);
app.use("/api/leaderboard", leaderboardRouter);
app.use("/api/country-guess", countryGuessRouter);
app.use("/api/geojson", geojsonRouter);
app.use("/api/challenges", challengesRouter);
app.use("/api/presets", presetsRouter);
app.use("/api/quizzes", createQuizRouter(io));

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  const status = error.status ?? 500;
  if (status >= 500) {
    console.error(error);
  }
  res.status(status).json({ error: status >= 500 ? "Napaka na strežniku" : error.message });
};

app.use(handleError);

server.listen(port, () => {
  console.log(`API teče na http://localhost:${port}/api`);
});
