import "dotenv/config";

import app from "./app.js";

const PORT = process.env.PORT || 3000;

console.log("VERSÃO ATUAL DA GITROADMAP API");
console.log("NODE_ENV:", process.env.NODE_ENV);
console.log("PORT:", process.env.PORT);

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});

