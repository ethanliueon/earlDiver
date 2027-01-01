#!/bin/sh
# (10.8.0) every scene of the picture tests, three browsers at once:  tools/tests/shotall.sh <port> <outdir> [W H]
rm -rf "$2"; mkdir -p "$2"
for k in 0 1 2; do SHARD=$k/3 node "$(dirname "$0")/shots.cjs" "$1" "$2" "${3:-844}" "${4:-390}" > "$2/log$k.txt" 2>&1 & done; wait
cat "$2"/log?.txt
