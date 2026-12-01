import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const MEMORY_DIR = join(homedir(), ".pi", "agent", "memory");
const MAX_CHARS = 6000;

const PROTOCOL = `Memory: durable notes from past sessions live in ${MEMORY_DIR} (index.md, rules.md, environment.md, decisions.md). When the user corrects you, or a durable rule, environment quirk or design decision appears, append it to the right file in the format the file already uses and add a line to index.md. Do that without being asked to "remember". Use the read tool to open an entry by its index line.`;

function readMemory(file: string): string {
  try {
    return readFileSync(join(MEMORY_DIR, file), "utf8").trim();
  } catch {
    return "";
  }
}

export default function memoryExtension(pi: ExtensionAPI) {
  // Read fresh every run so edits apply without /reload.
  pi.on("before_agent_start", (event) => {
    const index = readMemory("index.md");
    if (!index) return;

    let text = `${PROTOCOL}\n\n${index}`;
    if (text.length > MAX_CHARS) {
      const marker = `\n\n[memory truncated at ${MAX_CHARS} chars]`;
      text = text.slice(0, MAX_CHARS - marker.length) + marker;
    }

    event.systemPromptOptions.sections.memory = text;
  });
}
