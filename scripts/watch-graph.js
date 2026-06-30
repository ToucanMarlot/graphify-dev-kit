import { spawn } from "child_process";
import fs from "fs";

let lastGraphUpdate = 0;
let running = false;
let debounceTimer = null;

// -------------------- CONFIG --------------------

const DEBOUNCE_MS = 1200;
const GRAPH_LOCK_FILE = ".graph.lock";

// -------------------- SAFE HELPERS --------------------

function safeIncludes(filename, text) {
  return typeof filename === "string" && filename.includes(text);
}

function isCodeFile(file = "") {
  return /\.(js|ts|dart|py|java|cpp|c|go|rs)$/.test(file);
}

function isDocFile(file = "") {
  return /\.(md|txt)$/.test(file);
}

function isAssetFile(file = "") {
  return /\.(png|jpg|jpeg|svg)$/.test(file);
}

function isIgnored(file = "") {
  return (
    safeIncludes(file, "node_modules") ||
    safeIncludes(file, "graphify-out") ||
    file === "SESSION_HANDOFF.md" ||
    file === "SESSION_STATE.json" ||
    file === ".handoff.lock"
  );
}

// -------------------- GRAPH LOCK --------------------

function acquireLock() {
  if (fs.existsSync(GRAPH_LOCK_FILE)) return false;
  fs.writeFileSync(GRAPH_LOCK_FILE, String(Date.now()));
  return true;
}

function releaseLock() {
  if (fs.existsSync(GRAPH_LOCK_FILE)) {
    fs.unlinkSync(GRAPH_LOCK_FILE);
  }
}

// -------------------- PIPELINE --------------------

function runGraphify() {
  if (running) return;
  if (!acquireLock()) {
    console.log("🔒 Graph locked — skipping update");
    return;
  }

  running = true;
  console.log("🔄 Running graphify update...");

  const proc = spawn("graphify", ["update", "."], {
    stdio: "inherit",
  });

  proc.on("exit", () => {
    lastGraphUpdate = Date.now();
    running = false;
    releaseLock();
    runLean();
  });
}

function runLean() {
  console.log("⚡ Generating lean graph...");
  spawn("node", ["scripts/generate-lean-graph.js"], {
    stdio: "inherit",
  });
}

// -------------------- EVENT QUEUE --------------------

function queueGraphUpdate(filename, type) {
  console.log(`📥 Queued: ${filename} (${type})`);

  if (debounceTimer) clearTimeout(debounceTimer);

  debounceTimer = setTimeout(() => {
    const now = Date.now();

    // throttle rapid repeats
    if (now - lastGraphUpdate < 800) {
      console.log("⏱️ Skipping duplicate burst update");
      return;
    }

    runGraphify();
  }, DEBOUNCE_MS);
}

// -------------------- WATCHER --------------------

fs.watch(".", { recursive: true }, (event, filename) => {
  if (!filename) return;
  if (isIgnored(filename)) return;

  if (isCodeFile(filename)) {
    queueGraphUpdate(filename, "code");
    return;
  }

  if (isDocFile(filename) || isAssetFile(filename)) {
    const now = Date.now();

    if (now - lastGraphUpdate > 15000) {
      queueGraphUpdate(filename, "doc");
    } else {
      console.log(`📄 Minor change → lean update: ${filename}`);
      runLean();
    }
  }
});

console.log("👀 Phase 5 Smart Watcher ACTIVE (debounced + locked)");