
import "dotenv/config";
import { App } from "@octokit/app";

const appId = Number(process.env.GITHUB_APP_ID);

const privateKey = process.env.GITHUB_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!appId || !privateKey) {
    throw new Error(
        "GITHUB_APP_ID ou GITHUB_PRIVATE_KEY não configurado."
    );
}

const githubApp = new App({
    appId,
    privateKey,
});

export default githubApp;
