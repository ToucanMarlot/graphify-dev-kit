import fs from "fs";
import { spawn } from "child_process";
import { isGraphHealthy } from "./graph-health.js";
import { parseSessionHandoff } from "./parse-session.js";
import { parseGraphLean } from "./parse-graph.js";

console.log("🚀 Bootstrapping session context (Phase 5)");

// -------------------- CLEAN LOCK --------------------

if (fs.existsSync(".handoff.lock")) {
  fs.unlinkSync(".handoff.lock");
}

// -------------------- HEALTH CHECK --------------------

const SAFE_MODE = process.env.SAFE_MODE === "true";
const health = isGraphHealthy();

console.log("🧠 Graph health:", health.reason);

// Only rebuild graph if truly necessary
if (SAFE_MODE || !health.ok || health.reason === "lean_missing") {
  console.log("🔄 Graph rebuild required...");

  spawn("graphify", ["update", "."], { stdio: "inherit" }).on("exit", () => {
    spawn("node", ["scripts/generate-lean-graph.js"], {
      stdio: "inherit",
    });
  });
} else {
  console.log("✅ System healthy → skipping rebuild");
}

// -------------------- SESSION LOADING --------------------

let session = null;
let graph = null;

// SESSION HANDOFF (authoritative memory)
if (fs.existsSync("SESSION_HANDOFF.md")) {
  session = parseSessionHandoff();
} else {
  console.log(
    "⚠️ Missing SESSION_HANDOFF.md — run npm run exit to initialize session"
  );
  session = {
    phase: null,
    raw: null,
    json: null,
  };
}

// GRAPH (advisory structure)
if (fs.existsSync("graphify-out/GRAPH_REPORT_LEAN.md")) {
  graph = parseGraphLean(
    fs.readFileSync("graphify-out/GRAPH_REPORT_LEAN.md", "utf-8")
  );
}

// -------------------- PHASE RESOLUTION (NO MUTATION) --------------------

const sessionPhase = session?.phase ?? null;
const graphPhase = graph?.phase ?? null;

// Phase decision rule:
// 1. session is authoritative
// 2. graph is advisory fallback
const resolvedPhase = sessionPhase ?? graphPhase ?? 1;

// -------------------- STATE ALIGNMENT --------------------

const machineState = {
  version: 2,
  timestamp: new Date().toISOString(),

  // 🔥 SINGLE SOURCE OF TRUTH (never overwritten here)
  phase: resolvedPhase,

  focus: {
    primary_nodes: graph?.priorityNodes || [],
    active_features: [],
    ignored_nodes: [],
  },

  progress: {},

  runtime: {
    session_exists: !!session,
    graph_exists: !!graph,
    last_session_summary: session?.raw?.slice(0, 200) || null,
  },

  graph_alignment: {
    session_phase: sessionPhase,
    graph_phase: graphPhase,
    resolved_phase: resolvedPhase,
    aligned:
      !sessionPhase ||
      !graphPhase ||
      sessionPhase === graphPhase,
  },
};

// -------------------- WRITE STATE (ONLY STATE FILE) --------------------

fs.writeFileSync(
  "SESSION_STATE.json",
  JSON.stringify(machineState, null, 2)
);

console.log(`✅ Bootstrap complete → Phase ${resolvedPhase}`);
console.log("📌 Session + Graph now coordinated (no overwrite of SESSION_HANDOFF)");