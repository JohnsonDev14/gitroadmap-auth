import authService from "../services/authService.js";

class AuthController {

    async register(req, res) {
        try {
            const user = await authService.register(req.body);

            return res.status(201).json({
                message: "Usuário cadastrado com sucesso.",
                user
            });

        } catch (error) {
            return res.status(error.statusCode || 500).json({
                message: error.statusCode
                    ? error.message
                    : "Erro interno do servidor."
            });
        }
    }

    async login(req, res) {
        try {
            const { identifier, senha } = req.body;

            const result = await authService.login(
                identifier,
                senha
            );

            return res.status(200).json({
                message: "Login realizado com sucesso.",
                ...result
            });

        } catch (error) {
            return res.status(error.statusCode || 500).json({
                message: error.statusCode
                    ? error.message
                    : "Erro interno do servidor."
            });
        }
    }

    async me(req, res) {
        try {
            const user = await authService.getMe(req.userId);

            return res.status(200).json({
                user
            });

        } catch (error) {
            return res.status(error.statusCode || 500).json({
                message: error.statusCode
                    ? error.message
                    : "Erro interno do servidor."
            });
        }
    }
}

export default new AuthController();