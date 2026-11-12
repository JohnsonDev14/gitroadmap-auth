
import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import githubRoutes from "./routes/githubRoutes.js";
import compareRoutes from "./routes/compareRoutes.js";
import graphRoutes from "./routes/graphRoutes.js";

const app = express();

const corsOptions = {
    origin: [
        "https://gitroadmap.netlify.app",
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],
    allowedHeaders: [
        "Content-Type",
        "Authorization"
    ],
    credentials: true
};

// CORS precisa vir antes das rotas.
app.use(cors(corsOptions));

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/github", githubRoutes);
app.use("/api/compare", compareRoutes);
app.use("/api/graph", graphRoutes);

export default app;
