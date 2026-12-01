#!/bin/bash
# Hard stop for things only Pablo does: push, open/merge PRs, terraform apply/destroy.
cmd=$(python3 -c 'import json,sys; print(json.load(sys.stdin).get("tool_input",{}).get("command",""))')
if echo "$cmd" | grep -qE '\bgit([[:space:]]+-[^[:space:]]+([[:space:]]+[^-[:space:]][^[:space:]]*)?)*[[:space:]]+push\b|\bgh[[:space:]]+pr[[:space:]]+(create|merge)\b|\bterraform\b[^;&|]*\b(apply|destroy)\b'; then
  echo '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"Push, PR create/merge and terraform apply are for Pablo only."}}'
fi
exit 0
