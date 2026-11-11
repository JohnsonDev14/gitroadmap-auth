
/**
 * Constrói o grafo de versionamento de um repositório.
 *
 * @param {Object} graphData Dados coletados do GitHub.
 * @returns {Object} Grafo organizado com nós, arestas e branches.
 */
export function buildRepositoryGraph(graphData) {
    if (
        !graphData ||
        !Array.isArray(graphData.commits) ||
        !Array.isArray(graphData.branches)
    ) {
        throw new Error("Dados do repositório inválidos.");
    }

    // Índice de commits para localizar os nós pelo SHA.
    const commitsMap = new Map();

    for (const commit of graphData.commits) {
        if (!commit.sha) {
            throw new Error("Foi encontrado um commit sem SHA.");
        }

        if (commitsMap.has(commit.sha)) {
            throw new Error(`Commit duplicado: ${commit.sha}`);
        }

        commitsMap.set(commit.sha, commit);
    }

    // Cria os nós do grafo.
    const nodes = graphData.commits.map(commit => ({
        id: commit.sha,
        short_sha: commit.short_sha,
        message: commit.message,
        author: commit.author,
        date: commit.date,
        html_url: commit.html_url,
        is_merge: commit.parents.length > 1,
        parents: commit.parents,
        branches: commit.branches ?? [],
        type: commit.parents.length > 1
            ? "merge"
            : "commit"
    }));

    // Cria as conexões entre os commits.
    const edges = [];
    const missingParents = [];

    for (const commit of graphData.commits) {
        for (const parentSha of commit.parents ?? []) {
            if (!commitsMap.has(parentSha)) {
                missingParents.push({
                    child: commit.sha,
                    parent: parentSha
                });

                continue;
            }

            edges.push({
                id: `${parentSha}-${commit.sha}`,
                source: parentSha,
                target: commit.sha
            });
        }
    }

    // Organiza as informações das branches.
    const branches = graphData.branches.map(branch => ({
        name: branch.name,
        protected: branch.protected,
        head_sha: branch.head_sha,
        head_short_sha: branch.head_short_sha,
        head_exists: commitsMap.has(branch.head_sha)
    }));

    // Identifica os commits iniciais do grafo.
    const roots = nodes
        .filter(node => node.parents.length === 0)
        .map(node => node.id);

    // Identifica os commits finais de cada branch.
    const heads = branches.map(branch => ({
        branch: branch.name,
        commit_sha: branch.head_sha
    }));

    return {
        repository: graphData.repository,

        statistics: {
            total_branches: branches.length,
            total_commits: nodes.length,
            total_edges: edges.length,
            total_merges: nodes.filter(node => node.is_merge).length,
            total_roots: roots.length,
            missing_parents: missingParents.length
        },

        branches,
        nodes,
        edges,
        roots,
        heads,
        missingParents
    };
}
