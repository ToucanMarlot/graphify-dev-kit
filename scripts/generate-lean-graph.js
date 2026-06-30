import { spawn } from "child_process";
import fs from "fs";

console.log("⚡ Building lean graph...");

const proc = spawn("graphify", ["update", "."], {
  stdio: "inherit",
});

proc.on("exit", () => {
  const leanPath = "graphify-out/GRAPH_REPORT_LEAN.md";

  if (fs.existsSync(leanPath)) {
    console.log("✅ Lean graph updated");
  } else {
    console.log("⚠️ Lean graph missing — check graphify config");
  }
});