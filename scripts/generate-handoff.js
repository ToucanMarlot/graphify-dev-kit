import fs from "fs";
import { buildSession } from "./session-template.js";

export function generateHandoff(notes = "") {
  const session = buildSession(notes);

  fs.writeFileSync(
    "SESSION_HANDOFF.md",
    session,
    "utf8"
  );

  console.log("📝 SESSION_HANDOFF.md updated");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  generateHandoff(process.argv.slice(2).join(" "));
}