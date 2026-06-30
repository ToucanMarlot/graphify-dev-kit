import fs from "fs";

export function isGraphHealthy() {
  const leanExists = fs.existsSync("graphify-out/GRAPH_REPORT_LEAN.md");
  const fullExists = fs.existsSync("graphify-out/GRAPH_REPORT.md");

  if (!leanExists && !fullExists) {
    return {
      ok: false,
      reason: "no_graph_reports"
    };
  }

  if (!leanExists && fullExists) {
    return {
      ok: false,
      reason: "lean_missing"
    };
  }

  return {
    ok: true,
    reason: "healthy"
  };
}