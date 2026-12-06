#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
[ -d "frontend flood guard/node_modules" ] || npm --prefix "frontend flood guard" install
[ -d "frontend flood guard/dist" ] || npm --prefix "frontend flood guard" run build
echo "Starting Flood Guard at http://localhost:5000"
node "backend flood guard/index.js"
