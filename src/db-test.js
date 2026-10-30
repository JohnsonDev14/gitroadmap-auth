import { prisma } from "./db.js";

try {
  await prisma.$connect();

  console.log("Conexão com PostgreSQL estabelecida!");

} catch (error) {
  console.error("Erro ao conectar:", error);

} finally {
  await prisma.$disconnect();
}