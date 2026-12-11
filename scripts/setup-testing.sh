#!/usr/bin/env bash
# One-time setup of Vitest + React Testing Library, used by the Developer agent
# for unit and component tests. Run from the repo root (my-app), then commit.
set -euo pipefail

npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
npm pkg set scripts.test="vitest run --passWithNoTests"

# Keep the agents' scratch folder out of git.
grep -qxF ".agent/" .gitignore || echo ".agent/" >> .gitignore

echo "Test setup done. Try: npm run test"
