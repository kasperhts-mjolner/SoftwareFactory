#!/usr/bin/env bash
# Creates a mock feedback cluster that has reached its threshold, then hands it
# to the Product Owner agent by adding the "po-review" label.
#
# Usage:
#   ./scripts/mock-cluster.sh pass   # in scope, cheap: should go to planning
#   ./scripts/mock-cluster.sh fail   # out of scope, costly: should go to needs-human
set -euo pipefail

scenario="${1:-pass}"

case "$scenario" in
  pass)
    title="Cluster: Show pace in min/km, not only min/mile"
    body=$(cat <<'EOF'
## Cluster summary
Runners outside the US see pace only in minutes per mile and want minutes per kilometre.
Some also want distance in km throughout the app.

- **Type:** improvement
- **Area:** run stats, settings
- **Severity:** medium
- **Score:** 42 (threshold 30)
  - unique users: 12
  - trend: +40% week over week
  - recency: 9 of 12 reports from the last 14 days
EOF
)
    feedback=(
      "I'm in Denmark and the pace is in min/mile. Please add min/km!"
      "Love the app but I can't read my pace, everything is in miles. A km option would be great."
      "Feature request: a units setting. My watch shows min/km so the numbers never match."
      "Why is distance in miles? Could you detect it from my phone's region?"
    )
    ;;
  fail)
    title="Cluster: Live video stream of my run to friends"
    body=$(cat <<'EOF'
## Cluster summary
Users want to live-stream video from their phone camera during a run so friends can
watch and cheer in real time.

- **Type:** feature
- **Area:** social
- **Severity:** low
- **Score:** 33 (threshold 30)
  - unique users: 8
  - trend: stable
  - recency: 5 of 8 reports from the last 14 days
EOF
)
    feedback=(
      "It would be so cool if my friends could watch my marathon live through the app."
      "Add live streaming! Like Instagram live but while running."
      "Let my family see a live camera feed during races so they know I'm OK."
    )
    ;;
  *)
    echo "Usage: $0 pass|fail" >&2
    exit 1
    ;;
esac

url=$(gh issue create --title "$title" --body "$body" --label cluster)
number="${url##*/}"
echo "Created cluster issue #$number: $url"

for item in "${feedback[@]}"; do
  gh issue comment "$number" --body "**Feedback:** $item" >/dev/null
done
echo "Added ${#feedback[@]} feedback comments."

# Hand-off: the threshold is reached, so send the cluster to the Product Owner.
gh issue edit "$number" --add-label po-review >/dev/null
echo "Added label po-review. Watch the Actions tab: gh run watch"
