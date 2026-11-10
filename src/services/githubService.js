
import { randomBytes, createHash } from "node:crypto";

import githubApp from "../config/githubApp.js";

import {
    createPendingState,
    deletePendingState,
    completeInstallation
} from "../repositories/githubRepository.js";

function hashState(state) {
    return createHash("sha256")
        .update(state)
        .digest("hex");
}

export async function createInstallationUrl(userId) {
    const state = randomBytes(32).toString("hex");
    const stateHash = hashState(state);

    const expiresAt = new Date(
        Date.now() + 10 * 60 * 1000
    );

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

    // Evita perda de precisão em IDs grandes.
    const installationIdBigInt = BigInt(installationId);

    if (
        installationIdBigInt <= 0n ||
        installationIdBigInt > 9223372036854775807n
    ) {
        throw new Error("Installation ID inválido.");
    }

    // Consulta os dados do próprio GitHub App.
    const { data: appData } = await githubApp.octokit.request(
        "GET /app"
    );

    // Confere se a instalação pertence a este App.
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

    const stateHash = hashState(state);

    // Diagnóstico temporário
    console.log("DEBUG STATE:", {
        stateRecebido: state,
        stateHashCalculado: stateHash,
        installationId
    });

    return completeInstallation({
        stateHash,
        installationId: installationIdBigInt
    });
}
