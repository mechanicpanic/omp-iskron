# omp-iskron

Loads Iskron's pi extension (`extensions/iskron.js` of `iskron-ai/skills`) into omp: the `iskron_*` tools and the live case channel, with the bridge from the same release. The upstream repo has no `package.json`, so `omp plugin install git+…` cannot take it directly; this wrapper re-exports the extension from a clone pinned to the latest release tag.

    ./update.sh                                  # clone or move upstream/ to the latest release
    omp plugin link ~/Projects/vibes/omp-iskron

Restart omp sessions after `update.sh`. Do not also list `iskron` in `~/.omp/agent/mcp.json`: the tools would come twice.
