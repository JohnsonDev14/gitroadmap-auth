
import prisma from "../config/db.js";

export async function createPendingState({ stateHash, userId, expiresAt }) {
    await prisma.github_installation_state.deleteMany({
        where: {
            expira_em: {
                lte: new Date()
            }
        }
    });

    return prisma.github_installation_state.create({
        data: {
            state_hash: stateHash,
            usuario_id: userId,
            expira_em: expiresAt
        }
    });
}

export async function deletePendingState(stateHash) {
    return prisma.github_installation_state.deleteMany({
        where: {
            state_hash: stateHash
        }
    });
}

export async function completeInstallation({ stateHash, installationId }) {
    return prisma.$transaction(async (tx) => {
        const now = new Date();

        const pending = await tx.github_installation_state.findFirst({
            where: {
                state_hash: stateHash,
                expira_em: {
                    gt: now
                }
            }
        });

        // Diagnóstico temporário
        console.log("DEBUG INSTALLATION:", {
            stateEncontrado: Boolean(pending),
            stateHashRecebido: stateHash,
            dataAtual: now,
            expiracao: pending?.expira_em,
            usuarioId: pending?.usuario_id
        });

        if (!pending) {
            return { status: "invalid" };
        }

        const existingInstallation = await tx.conta_github.findUnique({
            where: {
                installationId
            }
        });

        if (
            existingInstallation &&
            existingInstallation.usuario_id !== pending.usuario_id
        ) {
            await tx.github_installation_state.delete({
                where: {
                    id: pending.id
                }
            });

            return { status: "conflict" };
        }

        await tx.conta_github.upsert({
            where: {
                usuario_id: pending.usuario_id
            },
            create: {
                usuario_id: pending.usuario_id,
                installationId
            },
            update: {
                installationId
            }
        });

        await tx.github_installation_state.delete({
            where: {
                id: pending.id
            }
        });

        return { status: "connected" };
    });
}

export async function getInstallationIdByUserId(userId) {
    const account = await prisma.conta_github.findUnique({
        where: {
            usuario_id: userId
        },
        select: {
            installationId: true
        }
    });

    return account?.installationId ?? null;
}
