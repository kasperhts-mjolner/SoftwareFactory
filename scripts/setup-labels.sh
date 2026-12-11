#!/usr/bin/env bash
# Creates (or updates) the labels the agent flow uses.
# Run from inside the repo folder, after `gh auth login`.
set -euo pipefail

gh label create cluster         --color "BFD4F2" --description "Feedback cluster"                    --force
gh label create below-threshold --color "EDEDED" --description "Cluster has not reached threshold"   --force
gh label create po-review       --color "FBCA04" --description "Waiting for Product Owner agent"     --force
gh label create planning        --color "0E8A16" --description "Waiting for Planning agent"          --force
gh label create spec-review     --color "5319E7" --description "Spec PR open, waiting for approval"  --force
gh label create ready-for-dev   --color "1D76DB" --description "Spec approved, ready for DevTeam"    --force
gh label create in-review       --color "C2E0C6" --description "PR open, in review and QA"          --force
gh label create agent-pr        --color "E4E669" --description "Pull request opened by an agent"    --force
gh label create needs-human     --color "D93F0B" --description "An agent stopped; a human decides"   --force

echo "Labels ready."
