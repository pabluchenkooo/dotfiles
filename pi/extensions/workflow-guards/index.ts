import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const hooks = join(dirname(fileURLToPath(import.meta.url)), "hooks");

function run(command: string, args: string[], cwd: string, input = "", timeout = 15000) {
  return new Promise<{ code: number | null; stdout: string; stderr: string }>((ok, fail) => {
    const child = spawn(command, args, { cwd, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "", stderr = "", expired = false;
    const timer = setTimeout(() => { expired = true; child.kill("SIGKILL"); }, timeout);
    child.stdout.on("data", data => { stdout += data; });
    child.stderr.on("data", data => { stderr += data; });
    child.stdin.on("error", () => {});
    child.on("error", error => { clearTimeout(timer); fail(error); });
    child.on("close", code => {
      clearTimeout(timer);
      if (expired) fail(new Error(`${command} timed out`));
      else ok({ code, stdout, stderr });
    });
    child.stdin.end(input);
  });
}

export default function (pi: ExtensionAPI) {
  pi.on("tool_call", async (event, ctx) => {
    if (event.toolName !== "bash") return;
    const command = (event.input as { command?: string }).command;
    if (typeof command !== "string") return;
    const payload = JSON.stringify({ cwd: ctx.cwd, tool_input: { command } });
    for (const [runner, script] of [
      ["bash", "no-push.sh"],
      ["bash", "commit-ticket.sh"],
      ["python3", "gettext-guard.py"],
    ]) {
      try {
        const result = await run(runner, [join(hooks, script)], ctx.cwd, payload);
        if (result.code !== 0) {
          return { block: true, reason: result.stderr.trim() || `${script} failed (exit ${result.code})` };
        }
        if (result.stdout.trim()) {
          const decision = JSON.parse(result.stdout).hookSpecificOutput;
          if (decision?.permissionDecision === "deny") {
            return { block: true, reason: decision.permissionDecisionReason || `Blocked by ${script}` };
          }
        }
      } catch (error) {
        return { block: true, reason: `Workflow guard ${script} could not run: ${String(error)}` };
      }
    }
  });

  pi.on("tool_result", async (event, ctx) => {
    if (event.isError || !["edit", "write"].includes(event.toolName)) return;
    const path = (event.input as { path?: string }).path;
    if (!path || !/\.(ex|exs|heex)$/.test(path)) return;
    const file = resolve(ctx.cwd, path);
    let directory = dirname(file);
    let root: string | undefined;
    // Preserve the Claude hook's choice of the outermost Mix formatter root.
    while (true) {
      if (existsSync(join(directory, "mix.exs")) && existsSync(join(directory, ".formatter.exs"))) root = directory;
      const parent = dirname(directory);
      if (parent === directory) break;
      directory = parent;
    }
    if (!root) return;
    let message: string;
    try {
      const result = await run("mix", ["format", file], root, "", 60000);
      message = result.code === 0
        ? `Workflow hook: mix format completed for ${file}.`
        : `Workflow hook: mix format failed for ${file}: ${result.stderr.trim() || result.stdout.trim() || result.code}`;
    } catch (error) {
      message = `Workflow hook: mix format failed for ${file}: ${String(error)}`;
    }
    return { content: [...event.content, { type: "text", text: message }] };
  });
}
