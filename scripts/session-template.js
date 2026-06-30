export function buildSession(notes) {

const timestamp =
new Date().toISOString();

const phaseMatch =
notes.match(/phase\s+(\d+)/i);

const phase =
phaseMatch
? Number(phaseMatch[1])
: 1;

return `# Session Handoff

## Project

<Project Name>

---

## Current Phase

Phase ${phase}

---

## Summary

${notes || "Session completed."}

---

## Current Focus

- TBD

---

## Next Steps

- Continue implementation

---

# MACHINE_STATE

\`\`\`json
{
  "version":1,
  "timestamp":"${timestamp}",
  "phase":${phase},
  "summary":${JSON.stringify(notes || "Session completed.")},
  "focus":[],
  "next":[]
}
\`\`\`
`;

}