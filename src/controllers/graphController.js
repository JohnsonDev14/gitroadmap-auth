
import { getRepositoryGraphData } from "../services/githubService.js";
import { buildRepositoryGraph } from "../services/graphService.js";

const graphController = {
    async graph(req, res) {
        try {
            const { owner, repo } = req.params;

            // Busca os dados do repositório no GitHub.
            const graphData = await getRepositoryGraphData(
                req.userId,
                owner,
                repo
            );

            // Processa os dados e constrói o grafo.
            const graph = buildRepositoryGraph(graphData);

            return res.status(200).json({
                message: "Grafo do repositório construído com sucesso.",
                ...graph
            });

        } catch (error) {
            console.error("ERRO AO CONSTRUIR GRAFO:", error);

            if (error.status === 404 || error.statusCode === 404) {
                return res.status(404).json({
                    message: "Repositório não encontrado."
                });
            }

            if (error.status === 403 || error.statusCode === 403) {
                return res.status(403).json({
                    message: "Acesso negado ao repositório."
                });
            }

            return res.status(500).json({
                message: "Não foi possível construir o grafo do repositório."
            });
        }
    }
};

export default graphController;
