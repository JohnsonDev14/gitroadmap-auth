import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import githubRoutes from "./routes/githubRoutes.js";

const app = express();

const corsOptions = {
    origin: [
        "https://gitroadmap.netlify.app"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
};

// CORS precisa vir antes das rotas
app.use(cors(corsOptions));

app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/github", githubRoutes);

export default app;
