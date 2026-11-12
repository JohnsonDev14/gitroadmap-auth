
import {
    createInstallationUrl,
    processInstallation,
    listInstallationRepositories,
    getRepositoryCommits,
    getRepositoryBranches,
    getRepositoryCommitDetails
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

        if (!process.env.FRONTEND_URL) {
            throw new Error("FRONTEND_URL não configurada.");
        }

        return res.redirect(
            `${process.env.FRONTEND_URL}/configuracoes?github=connected`
        );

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

async function repositories(req, res) {
    try {
        const repositories = await listInstallationRepositories(
            req.userId
        );

        return res.status(200).json({
            message: "Repositórios encontrados com sucesso.",
            total: repositories.length,
            repositories
        });
    } catch (error) {
        console.error("Erro ao buscar repositórios:", error);

        return res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : "Não foi possível buscar os repositórios do GitHub."
        });
    }
}

async function commits(req, res) {
    const { owner, repo } = req.params;

    if (!owner || !repo) {
        return res.status(400).json({
            message: "Informe o proprietário e o nome do repositório."
        });
    }

    try {
        const commits = await getRepositoryCommits(
            req.userId,
            owner,
            repo
        );

        return res.status(200).json({
            message: "Commits encontrados com sucesso.",
            repository: `${owner}/${repo}`,
            total: commits.length,
            commits
        });

    } catch (error) {
        console.error("Erro ao buscar commits:", error);

        const status =
            error.statusCode ||
            (error.status === 404 ? 404 :
                error.status === 403 ? 403 : 500);

        let message = "Não foi possível buscar os commits do GitHub.";

        if (error.statusCode) {
            message = error.message;
        } else if (status === 404) {
            message = "Repositório não encontrado ou sem acesso.";
        } else if (status === 403) {
            message = "O GitHub não autorizou o acesso aos commits.";
        }

        return res.status(status).json({ message });
    }
}

async function branches(req, res) {
    const { owner, repo } = req.params;

    if (!owner || !repo) {
        return res.status(400).json({
            message: "Informe o proprietário e o nome do repositório."
        });
    }

    try {
        const branches = await getRepositoryBranches(
            req.userId,
            owner,
            repo
        );

        return res.status(200).json({
            message: "Branches encontradas com sucesso.",
            repository: `${owner}/${repo}`,
            total: branches.length,
            branches
        });

    } catch (error) {
        console.error("Erro ao buscar branches:", error);

        const status =
            error.statusCode ||
            (error.status === 404 ? 404 :
                error.status === 403 ? 403 : 500);

        return res.status(status).json({
            message: error.statusCode
                ? error.message
                : status === 404
                    ? "Repositório não encontrado ou sem acesso."
                    : status === 403
                        ? "O GitHub não autorizou o acesso às branches."
                        : "Não foi possível buscar as branches do GitHub."
        });
    }
}

async function commitDetails(req, res) {
    const { owner, repo, sha } = req.params;

    if (!owner || !repo || !sha) {
        return res.status(400).json({
            message: "Informe o proprietário, repositório e SHA do commit."
        });
    }

    try {
        const commit = await getRepositoryCommitDetails(
            req.userId,
            owner,
            repo,
            sha
        );

        return res.status(200).json({
            message: "Detalhes do commit encontrados com sucesso.",
            repository: `${owner}/${repo}`,
            commit
        });

    } catch (error) {
        console.error("Erro ao buscar detalhes do commit:", error);

        const status =
            error.statusCode ||
            (error.status === 404 ? 404 :
                error.status === 403 ? 403 : 500);

        return res.status(status).json({
            message: error.statusCode
                ? error.message
                : status === 404
                    ? "Commit ou repositório não encontrado, ou sem acesso."
                    : status === 403
                        ? "O GitHub não autorizou o acesso ao commit."
                        : "Não foi possível buscar os detalhes do commit."
        });
    }
}

export default {
    install,
    setup,
    repositories,
    commits,
    branches,
    commitDetails
};
