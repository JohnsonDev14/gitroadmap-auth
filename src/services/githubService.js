
import { randomBytes, createHash } from "node:crypto";
import githubApp from "../config/githubApp.js";

import {
    createPendingState,
    deletePendingState,
    completeInstallation,
    getInstallationIdByUserId
} from "../repositories/githubRepository.js";

function hashState(state) {
    return createHash("sha256")
        .update(state)
        .digest("hex");
}

export async function createInstallationUrl(userId) {
    const state = randomBytes(32).toString("hex");
    const stateHash = hashState(state);

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await createPendingState({
        stateHash,
        userId,
        expiresAt
    });

    try {
        return await githubApp.getInstallationUrl({ state });
    } catch (error) {
        await deletePendingState(stateHash);
        throw error;
    }
}

export async function processInstallation({
    state,
    installationId
}) {
    if (
        typeof state !== "string" ||
        !/^[a-f0-9]{64}$/i.test(state)
    ) {
        throw new Error("State inválido.");
    }

    if (
        typeof installationId !== "string" ||
        !/^\d+$/.test(installationId)
    ) {
        throw new Error("Installation ID inválido.");
    }

    const installationIdBigInt = BigInt(installationId);

    if (
        installationIdBigInt <= 0n ||
        installationIdBigInt > 9223372036854775807n
    ) {
        throw new Error("Installation ID inválido.");
    }

    const { data: appData } = await githubApp.octokit.request(
        "GET /app"
    );

    const { data: installation } = await githubApp.octokit.request(
        "GET /app/installations/{installation_id}",
        {
            installation_id: installationId
        }
    );

    if (installation.app_id !== appData.id) {
        throw new Error(
            "A instalação não pertence ao GitRoadmapApp."
        );
    }

    return completeInstallation({
        stateHash: hashState(state),
        installationId: installationIdBigInt
    });
}

export async function listInstallationRepositories(userId) {
    // Busca a instalação vinculada ao usuário no banco de dados.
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

    // Cria um Octokit autenticado como a instalação do GitHub App.
    const octokit = await githubApp.getInstallationOctokit(
        numericInstallationId
    );

    // Busca os repositórios disponíveis para a instalação.
    const response = await octokit.request(
        "GET /installation/repositories",
        {
            per_page: 100
        }
    );

    const repositoriesData = response.data.repositories;

    // Organiza os dados que serão enviados ao frontend.
    return repositoriesData.map(repo => ({
        id: repo.id,
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description,
        private: repo.private,
        html_url: repo.html_url,
        default_branch: repo.default_branch,
        updated_at: repo.updated_at,
        owner: repo.owner.login
    }));
}


export async function getRepositoryCommits(userId, owner, repo) {
    // Recupera a instalação do GitHub App vinculada ao usuário.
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

    // Consulta os commits do repositório.
    const response = await octokit.request(
        "GET /repos/{owner}/{repo}/commits",
        {
            owner,
            repo,
            per_page: 100
        }
    );

    // Organiza os dados para o GitRoadmap.
    return response.data.map(commit => ({
        sha: commit.sha,
        short_sha: commit.sha.substring(0, 7),
        message: commit.commit.message,
        author: commit.author?.login
            ?? commit.commit.author?.name
            ?? "Desconhecido",
        date: commit.commit.author?.date ?? null,
        html_url: commit.html_url,
        parents: commit.parents.map(parent => parent.sha)
    }));
}


export async function getRepositoryBranches(userId, owner, repo) {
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

    const octokit = await githubApp.getInstallationOctokit(
        numericInstallationId
    );

    const response = await octokit.request(
        "GET /repos/{owner}/{repo}/branches",
        {
            owner,
            repo,
            per_page: 100
        }
    );

    return response.data.map(branch => ({
        name: branch.name,
        protected: branch.protected,
        commit_sha: branch.commit.sha,
        commit_short_sha: branch.commit.sha.substring(0, 7)
    }));
}


export async function getRepositoryCommitDetails(
    userId,
    owner,
    repo,
    sha
) {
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

    const octokit = await githubApp.getInstallationOctokit(
        numericInstallationId
    );

    const response = await octokit.request(
        "GET /repos/{owner}/{repo}/commits/{ref}",
        {
            owner,
            repo,
            ref: sha
        }
    );

    const commit = response.data;

    return {
        sha: commit.sha,
        short_sha: commit.sha.substring(0, 7),
        message: commit.commit.message,

        author: commit.author?.login
            ?? commit.commit.author?.name
            ?? "Desconhecido",

        date: commit.commit.author?.date ?? null,

        html_url: commit.html_url,

        parents: commit.parents.map(parent => parent.sha),

        stats: {
            additions: commit.stats?.additions ?? 0,
            deletions: commit.stats?.deletions ?? 0,
            total: commit.stats?.total ?? 0
        },

        files: (commit.files ?? []).map(file => ({
            filename: file.filename,
            status: file.status,
            additions: file.additions,
            deletions: file.deletions,
            changes: file.changes,
            patch: file.patch ?? null
        }))
    };
}
