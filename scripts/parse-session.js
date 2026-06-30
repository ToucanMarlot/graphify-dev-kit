import fs from "fs";

export function parseSession() {

  if (!fs.existsSync("SESSION_HANDOFF.md")) {
    return null;
  }

  const text = fs.readFileSync(
    "SESSION_HANDOFF.md",
    "utf8"
  );

  const jsonMatch =
    text.match(/```json([\s\S]*?)```/);

  let machineState = null;

  if (jsonMatch) {
    try {
      machineState = JSON.parse(
        jsonMatch[1]
      );
    } catch {
      machineState = null;
    }
  }

  return {

    raw: text,

    machineState,

    phase:
      machineState?.phase ??
      null

  };

}