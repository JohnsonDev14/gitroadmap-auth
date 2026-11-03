import bcrypt from "bcryptjs";

import userRepository from "../repositories/userRepository.js";
import { generateToken } from "../utils/jwt.js";

class AuthService {

    async register(data) {
        const { nome, username, email, senha } = data;

        if (!nome || !username || !email || !senha) {
            throw Object.assign(
                new Error("Todos os campos são obrigatórios."),
                { statusCode: 400 }
            );
        }

        if (senha.length < 8) {
            throw Object.assign(
                new Error("A senha deve possuir pelo menos 8 caracteres."),
                { statusCode: 400 }
            );
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedUsername = username.trim();

        const existingUser = await userRepository.findByIdentifier(
            normalizedEmail
        );

        const existingUsername = await userRepository.findByUsername(
            normalizedUsername
        );

        if (existingUser || existingUsername) {
            throw Object.assign(
                new Error("Email ou username já cadastrado."),
                { statusCode: 409 }
            );
        }

        const senha_hash = await bcrypt.hash(senha, 12);

        const user = await userRepository.create({
            nome: nome.trim(),
            username: normalizedUsername,
            email: normalizedEmail,
            senha_hash
        });

        return user;
    }

    async login(identifier, senha) {
        if (!identifier || !senha) {
            throw Object.assign(
                new Error("Informe seu usuário/email e senha."),
                { statusCode: 400 }
            );
        }

        const user = await userRepository.findByIdentifier(
            identifier.trim().toLowerCase()
        );

        if (!user) {
            throw Object.assign(
                new Error("Credenciais inválidas."),
                { statusCode: 401 }
            );
        }

        const passwordMatch = await bcrypt.compare(
            senha,
            user.senha_hash
        );

        if (!passwordMatch) {
            throw Object.assign(
                new Error("Credenciais inválidas."),
                { statusCode: 401 }
            );
        }

        await userRepository.updateLastAccess(user.id);

        const token = generateToken(user.id);

        return {
            user: {
                id: user.id,
                nome: user.nome,
                username: user.username,
                email: user.email
            },
            token
        };
    }

    async getMe(userId) {
        const user = await userRepository.findPublicById(userId);

        if (!user) {
            throw Object.assign(
                new Error("Usuário não encontrado."),
                { statusCode: 404 }
            );
        }

        return user;
    }
}

export default new AuthService();