// Loads Iskron's pi extension (extensions/iskron.js of iskron-ai/skills) into omp.
//
// The upstream code is not redistributed here: iskron-ai/skills has no license file. On first start
// the release pinned in package.json ("iskron": {"tag"}) is cloned from GitHub into .iskron/<tag>/;
// a GitHub Action moves the pin when upstream tags a release, so `omp plugin upgrade omp-iskron`
// brings the new one. A checkout made by ./update.sh in upstream/ (linked installs) takes precedence.
//
// The extension is imported from its own directory, not copied: it finds the bridge
// (skills/establish-mcp/scripts/iskron.mjs) relative to import.meta.url.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const ENTRY = "extensions/iskron.js";
const REPO = "https://github.com/iskron-ai/skills";

function upstreamRoot(): string {
	const checkout = join(here, "upstream");
	if (existsSync(join(checkout, ENTRY))) return checkout;

	const tag: unknown = JSON.parse(readFileSync(join(here, "package.json"), "utf8"))?.iskron?.tag;
	if (typeof tag !== "string" || !/^v\d+\.\d+\.\d+$/.test(tag)) {
		throw new Error(`omp-iskron: package.json pins no valid iskron.tag (${String(tag)})`);
	}
	const root = join(here, ".iskron", tag);
	if (existsSync(join(root, ENTRY))) return root;

	mkdirSync(dirname(root), { recursive: true });
	const staging = `${root}.tmp-${process.pid}-${Date.now()}`;
	try {
		execFileSync(
			"git",
			["-c", "advice.detachedHead=false", "clone", "-q", "--depth", "1", "--branch", tag, REPO, staging],
			{ stdio: ["ignore", "ignore", "pipe"], timeout: 180_000 },
		);
		rmSync(join(staging, ".git"), { recursive: true, force: true });
		try {
			renameSync(staging, root);
		} catch (error) {
			// Another omp session finished the same clone first.
			if (!existsSync(join(root, ENTRY))) throw error;
		}
	} catch (error) {
		const detail = error instanceof Error && "stderr" in error ? String(error.stderr).trim() : String(error);
		throw new Error(`omp-iskron: cannot fetch ${REPO} ${tag}: ${detail}`);
	} finally {
		rmSync(staging, { recursive: true, force: true });
	}
	if (!existsSync(join(root, ENTRY))) throw new Error(`omp-iskron: ${REPO} ${tag} has no ${ENTRY}`);
	return root;
}

export default async function iskron(pi: unknown): Promise<void> {
	const module = await import(pathToFileURL(join(upstreamRoot(), ENTRY)).href);
	await module.default(pi);
}
