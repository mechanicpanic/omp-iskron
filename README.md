# omp-iskron

Loads Iskron's pi extension (`extensions/iskron.js` of `iskron-ai/skills`) into omp: the `iskron_*` tools and the live case channel, with the bridge from the same release. The upstream repo has no `package.json`, so `omp plugin install` cannot take it directly; this wrapper is the package around it.

    omp plugin install github:mechanicpanic/omp-iskron
    omp plugin upgrade omp-iskron                # later: move to the newest pinned release

The wrapper carries no upstream code (`iskron-ai/skills` has no license file). `package.json` pins a release tag (`"iskron": {"tag": …}`); on the first omp start after install or upgrade, `index.ts` clones that tag from GitHub into `.iskron/<tag>/` inside the plugin directory (needs `git` and network once) and imports the extension from there. A GitHub Action checks upstream every 6 hours and commits the new pin, so `omp plugin upgrade omp-iskron` is all an update takes. Restart omp sessions afterwards.

For development, a linked checkout works too; a clone in `upstream/` takes precedence over the pin:

    git clone https://github.com/mechanicpanic/omp-iskron && cd omp-iskron
    ./update.sh                                  # clone or move upstream/ to the latest release
    omp plugin link .

Do not also list `iskron` in `~/.omp/agent/mcp.json`: the tools would come twice.
