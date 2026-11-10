
import {
    createInstallationUrl,
    processInstallation
} from "../services/githubService.js";

async function install(req, res) {
    try {
        const url = await createInstallationUrl(req.userId);

        return res.status(200).json({
            message: "URL de instalação criada.",
            url
        });

    } catch (error) {
        console.error("Erro ao iniciar instalação:", error);

        return res.status(500).json({
            message: "Não foi possível iniciar a instalação do GitHub."
        });
    }
}

async function setup(req, res) {
    const {
        installation_id,
        setup_action,
        state
    } = req.query;

    if (
        typeof installation_id !== "string" ||
        typeof state !== "string"
    ) {
        return res.status(400).json({
            message: "Parâmetros de instalação ausentes."
        });
    }

    try {
        const result = await processInstallation({
            state,
            installationId: installation_id
        });

        if (result.status === "invalid") {
            return res.status(400).json({
                message: "Solicitação inválida ou expirada."
            });
        }

        if (result.status === "conflict") {
            return res.status(409).json({
                message: "Esta instalação já está vinculada a outro usuário."
            });
        }

        return res.status(200).json({
            message: "GitHub App conectado com sucesso!",
            setup_action
        });

    } catch (error) {
        console.error("Erro ao concluir instalação:", error);

        if (error.status === 404) {
            return res.status(400).json({
                message: "Instalação não encontrada no GitHub."
            });
        }

        return res.status(500).json({
            message: "Não foi possível validar a instalação."
        });
    }
}

export default {
    install,
    setup
};
