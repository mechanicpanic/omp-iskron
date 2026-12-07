#!/bin/sh
# Moves upstream/ to the latest iskron-ai/skills release (never main). Restart omp sessions afterwards.
set -eu
cd "$(dirname "$0")"
[ -d upstream/.git ] || git clone -q --filter=blob:none https://github.com/iskron-ai/skills upstream
git -C upstream fetch -q --tags origin
tag=$(git -C upstream tag --list 'v*' --sort=-v:refname | head -n 1)
git -C upstream -c advice.detachedHead=false checkout -q "$tag"
echo "iskron-ai/skills $tag"
