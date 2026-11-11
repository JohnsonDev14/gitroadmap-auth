import githubApp from "../config/githubApp.js";

import {
    getInstallationIdByUserId
} from "../repositories/githubRepository.js";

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
        throw Object.assign(
            new Error("Installation ID inválido."),
            { statusCode: 500 }
        );
    }

    // Autentica como a instalação do GitHub App.
    const octokit = await githubApp.getInstallationOctokit(
        numericInstallationId
    );

    const perPage = 100;
    let page = 1;

    const allCommits = [];
    let firstComparison = null;

    // Percorre todas as páginas de commits.
    while (true) {
        const response = await octokit.request(
            "GET /repos/{owner}/{repo}/compare/{basehead}",
            {
                owner,
                repo,
                basehead: `${base}...${head}`,
                per_page: perPage,
                page
            }
        );

        const comparison = response.data;

        // Guarda os dados gerais e os arquivos da primeira página.
        if (page === 1) {
            firstComparison = comparison;
        }

        // Acumula os commits encontrados nesta página.
        allCommits.push(...comparison.commits);

        // Se retornou menos de 100 commits, chegamos à última página.
        if (comparison.commits.length < perPage) {
            break;
        }

        page++;
    }

    const comparison = firstComparison;

    // Organiza os dados para o GitRoadmap.
    return {
        status: comparison.status,
        ahead_by: comparison.ahead_by,
        behind_by: comparison.behind_by,
        total_commits: comparison.total_commits,

        base,
        head,

        merge_base_commit:
            comparison.merge_base_commit?.sha ?? null,

        commits: allCommits.map(commit => {
    const parents = (commit.parents ?? []).map(
        parent => parent.sha
    );

    return {
        sha: commit.sha,
        short_sha: commit.sha.substring(0, 7),
        message: commit.commit.message,

        author: commit.author?.login
            ?? commit.commit.author?.name
            ?? "Desconhecido",

        date: commit.commit.author?.date ?? null,

        // Relacionamentos com os commits anteriores
        parents,

        // Identifica commits de merge
        is_merge: parents.length > 1
    };
}),

        files: (comparison.files ?? []).map(file => ({
            filename: file.filename,
            previous_filename: file.previous_filename ?? null,
            status: file.status,
            additions: file.additions,
            deletions: file.deletions,
            changes: file.changes,
            patch: file.patch ?? null
        }))
    };
}
