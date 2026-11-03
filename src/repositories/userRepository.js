import prisma from "../config/db.js";

class UserRepository {
    async findByUsername(username) {
        return prisma.usuario.findUnique({
            where: { username }
        });
    }

    async findByEmail(email) {
        return prisma.usuario.findFirst({
            where: { email }
        });
    }

    async findByIdentifier(identifier) {
        return prisma.usuario.findFirst({
            where: {
                OR: [
                    { username: identifier },
                    { email: identifier }
                ]
            }
        });
    }

    async create(data) {
        return prisma.usuario.create({
            data: {
                nome: data.nome,
                username: data.username,
                email: data.email,
                senha_hash: data.senha_hash,

                usuario_preferencia: {
                    create: {}
                }
            },
            select: {
                id: true,
                nome: true,
                username: true,
                email: true,
                bio: true,
                foto_url: true,
                criado_em: true
            }
        });
    }

    async findPublicById(id) {
        return prisma.usuario.findUnique({
            where: { id },
            select: {
                id: true,
                nome: true,
                username: true,
                email: true,
                bio: true,
                foto_url: true,
                criado_em: true,
                ultimo_acesso: true,
                usuario_preferencia: true
            }
        });
    }

    async updateLastAccess(id) {
        return prisma.usuario.update({
            where: { id },
            data: {
                ultimo_acesso: new Date()
            }
        });
    }
}

export default new UserRepository();