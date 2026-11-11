
export async function compareRepositoryCommits(
    userId,
    owner,
    repo,
    base,
    head
) {
    // Recupera a instalação vinculada ao usuário.
    const installationId = await getInstallationIdByUserId(userId);

    if (!installationId) {
        throw Object.assign(
            new Error("GitHub App não está conectado a esta conta."),
            { statusCode: 404 }
        );
    }

    const numericInstallationId = Number(installationId);

    if (!Number.isSafeInteger(numericInstallationId)) {
        throw new Error("Installation ID inválido.");
    }

    // Autentica como a instalação do GitHub App.
    const octokit = await githubApp.getInstallationOctokit(
        numericInstallationId
    );

    // Compara o commit base com o commit mais recente.
    const response = await octokit.request(
        "GET /repos/{owner}/{repo}/compare/{basehead}",
        {
            owner,
            repo,
            basehead: `${base}...${head}`,
            per_page: 100
        }
    );

    const comparison = response.data;

    // Organiza os dados para o GitRoadmap.
    return {
        status: comparison.status,
        ahead_by: comparison.ahead_by,
        behind_by: comparison.behind_by,
        total_commits: comparison.total_commits,

        base_commit: comparison.merge_base?.sha ?? null,

        commits: comparison.commits.map(commit => ({
            sha: commit.sha,
            short_sha: commit.sha.substring(0, 7),
            message: commit.commit.message,
            author: commit.author?.login
                ?? commit.commit.author?.name
                ?? "Desconhecido",
            date: commit.commit.author?.date ?? null
        })),

        files: (comparison.files ?? []).map(file => ({
            filename: file.filename,
            status: file.status,
            additions: file.additions,
            deletions: file.deletions,
            changes: file.changes,
            patch: file.patch ?? null
        }))
    };
}
