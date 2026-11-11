
import {
    compareRepositoryCommits
} from "../services/compareService.js";

async function compareCommits(req, res) {
    const { owner, repo, base, head } = req.params;

    // Valida os parâmetros recebidos.
    if (!owner || !repo || !base || !head) {
        return res.status(400).json({
            message: "Informe o proprietário, repositório e os dois SHAs."
        });
    }

    try {
        // Solicita ao Service a comparação entre os commits.
        const comparison = await compareRepositoryCommits(
            req.userId,
            owner,
            repo,
            base,
            head
        );

        return res.status(200).json({
            message: "Comparação realizada com sucesso.",
            repository: `${owner}/${repo}`,
            comparison
        });

    } catch (error) {
        console.error("Erro ao comparar commits:", error);

        const status =
            error.statusCode ||
            (error.status === 404 ? 404 :
             error.status === 403 ? 403 : 500);

        return res.status(status).json({
            message: status === 404
                ? "Repositório ou commit não encontrado, ou sem acesso."
                : status === 403
                    ? "O GitHub não autorizou a comparação."
                    : "Não foi possível comparar os commits."
        });
    }
}

export default {
    compareCommits
};
