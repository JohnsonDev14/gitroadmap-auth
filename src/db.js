// Carrega as variáveis de ambiente definidas no arquivo .env,
// permitindo acessar informações como a URL de conexão do banco.
import "dotenv/config";

// Importa o adaptador responsável por integrar o driver PostgreSQL ao Prisma.
import { PrismaPg } from "@prisma/adapter-pg";

// Importa o Prisma Client gerado a partir do schema.prisma,
// que disponibiliza os métodos para consultar e manipular os modelos do banco.
import { PrismaClient } from "./generated/prisma/client.ts";

// Cria o adaptador PostgreSQL utilizando a URL de conexão armazenada
// na variável de ambiente DATABASE_URL.
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

// Inicializa o Prisma Client com o adaptador configurado
// e exporta uma única instância para ser reutilizada em toda a aplicação.
export const prisma = new PrismaClient({
  adapter,
});

async function getUsers(){
    const user = await prisma.usuario.findMany()
    console.log(user)
}

getUsers()