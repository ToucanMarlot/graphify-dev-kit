Graphify + GSD + Opencode Runtime Specification (v1)
🎯 Core Principle

This system has one session source, one runtime state, and one graph source.

Everything else is derived and must NOT introduce conflicting authority.

🧩 SOURCE OF TRUTH RULES
1. SESSION (Human Memory)
SESSION_HANDOFF.md
Purpose: session summary + next step intent
Written by: npm run exit
Contains: phase, progress, notes, next actions
❌ NEVER written by bootstrap or watcher
✔ ONLY authority for “what happened”
2. RUNTIME STATE (Machine Snapshot)
SESSION_STATE.json
Purpose: runtime system state snapshot
Written by: bootstrap-context.js
Contains: resolved phase + graph alignment + runtime context
❌ NEVER manually edited
✔ Overwritten every npm run dev
3. ARCHITECTURE GRAPH
graphify-out/GRAPH_REPORT_LEAN.md
Purpose: system structure + dependencies
Written by: watcher (watch-graph.js)
Updated continuously during development
Used for: node prioritisation + structural awareness
4. PLANNING LAYER
.planning/STATE.md
Purpose: long-term roadmap (GSD phases)
NOT runtime input
Used for: planning only
5. RULES LAYER
AGENTS.md
Purpose: AI behavior constraints
Static file
NEVER modified at runtime
⚙️ SYSTEM EXECUTION FLOW
🚀 Start
npm run dev
Bootstrap does:
Reads:
SESSION_HANDOFF.md
GRAPH_REPORT_LEAN.md
Creates:
SESSION_STATE.json

✔ Does NOT modify session memory

🧠 During Development

Watcher:

updates graph automatically
never touches session memory

Developer:

writes code only
🛑 End Session
npm run exit -- "Phase X ... notes"

Creates:

updates SESSION_HANDOFF.md
extracts phase from exit message
stores next-step context

✔ This is the ONLY session write authority

🔥 PHASE RULE (CRITICAL)

Phase is ALWAYS defined by SESSION_HANDOFF.md

Allowed flow:

SESSION_HANDOFF → bootstrap → SESSION_STATE.json

Forbidden:
graph overriding phase
bootstrap rewriting session
watcher influencing phase
🧠 DATA AUTHORITY MAP
Concept	Source File
Session intent	SESSION_HANDOFF.md
Runtime state	SESSION_STATE.json
Architecture	GRAPH_REPORT_LEAN.md
Roadmap	.planning/STATE.md
AI rules	AGENTS.md
🔁 DATA FLOW
npm run exit
    ↓
SESSION_HANDOFF.md (source of truth)
    ↓
npm run dev (bootstrap)
    ↓
SESSION_STATE.json (runtime snapshot)
    ↓
graphify watcher updates GRAPH_REPORT_LEAN.md
    ↓
Opencode reads all layers (read-only)
🚫 STRICT RULES
NEVER:
overwrite SESSION_HANDOFF.md in bootstrap
derive phase from graph alone
let watcher modify session files
mix runtime state with human memory
ONLY WRITE:
SESSION_HANDOFF.md → exit script
SESSION_STATE.json → bootstrap
GRAPH_REPORT_LEAN.md → watcher
🧭 OPENCODE CONTEXT RULE

Opencode must read:

SESSION_HANDOFF.md
SESSION_STATE.json
AGENTS.md
.planning/STATE.md
GRAPH_REPORT_LEAN.md

But:

Only SESSION_HANDOFF.md defines “what happened”

🧱 WHY THIS SYSTEM WORKS
eliminates phase drift
prevents session resets
stabilises long-running dev work
ensures reproducible context
keeps AI behaviour deterministic
🧠 SUMMARY

SESSION = memory
STATE = runtime
GRAPH = structure
PLANNING = roadmap
RULES = behavior

Nothing else is authoritative.