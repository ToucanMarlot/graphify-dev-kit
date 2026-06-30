import { generateHandoff } from "./generate-handoff.js";

const notes =
  process.argv.slice(2).join(" ") ||
  "Session ended.";

console.log("🛑 Ending session...");

generateHandoff(notes);

console.log("✅ Session saved.");