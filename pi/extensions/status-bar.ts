import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { truncateToWidth } from "@earendil-works/pi-tui";

const paint = (color: number, text: string) =>
  `\x1b[38;5;${color}m${text}\x1b[0m`;

const cyan = (s: string) => paint(45, s);
const green = (s: string) => paint(118, s);
const yellow = (s: string) => paint(220, s);
const red = (s: string) => paint(203, s);
const gray = (s: string) => paint(245, s);

function compact(n: number): string {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${+(n / 1_000).toFixed(1)}k`;
  return `${Math.round(n)}`;
}

function meter(percent: number): string {
  const filled = Math.round(Math.max(0, Math.min(100, percent)) / 10);
  const diamonds = "◆".repeat(filled) + "◇".repeat(10 - filled);
  const color = percent >= 90 ? red : percent >= 70 ? yellow : green;
  return color(`${diamonds} ${percent.toFixed(0)}%`);
}

export default function (pi: ExtensionAPI) {
  pi.on("session_start", (_event, ctx) => {
    if (!ctx.hasUI) return;

    ctx.ui.setFooter((tui, _theme, footerData) => {
      const unsubscribe = footerData.onBranchChange(() =>
        tui.requestRender()
      );

      return {
        dispose: unsubscribe,
        invalidate() { },

        render(width: number): string[] {
          let input = 0;
          let output = 0;
          let cacheRead = 0;
          let cacheWrite = 0;
          let cost = 0;

          for (const entry of ctx.sessionManager.getEntries()) {
            let usage;

            if (entry.type === "message") {
              const message = entry.message;
              if (
                message.role === "assistant" ||
                message.role === "toolResult"
              ) {
                usage = message.usage;
              }
            } else if ("usage" in entry) {
              usage = entry.usage;
            }

            if (!usage) continue;
            input += usage.input ?? 0;
            output += usage.output ?? 0;
            cacheRead += usage.cacheRead ?? 0;
            cacheWrite += usage.cacheWrite ?? 0;
            cost += usage.cost?.total ?? 0;
          }

          const context = ctx.getContextUsage();
          const capacity =
            context?.contextWindow ?? ctx.model?.contextWindow ?? 0;
          const percent = context?.percent;
          const known =
            typeof percent === "number" && Number.isFinite(percent);

          const contextDisplay = known
            ? meter(percent)
            : gray("◇◇◇◇◇◇◇◇◇◇ ?%");

          const remaining = known
            ? `${Math.max(0, 100 - percent).toFixed(0)}% left`
            : "awaiting usage";

          const model = ctx.model?.name ?? ctx.model?.id ?? "No model";
          const branch = footerData.getGitBranch();

          const firstLine = [
            cyan(`ϟ ${model}`),
            `ctx ${contextDisplay}`,
            gray(`/ ${compact(capacity)} · ${remaining}`),
            yellow(`≈ $${cost.toFixed(3)}`),
          ].join("  ");

          const secondLine = [
            cyan(`↑ ${compact(input)}`),
            cyan(`↓ ${compact(output)}`),
            gray(`cache R ${compact(cacheRead)} W ${compact(cacheWrite)}`),
            branch ? green(`⑂ ${branch}`) : "",
          ].filter(Boolean).join("  ");

          const lines = [firstLine, secondLine];
          const statuses = [...footerData.getExtensionStatuses().values()];
          if (statuses.length) lines.push(statuses.join("  "));

          return lines.map(line => truncateToWidth(line, width));
        },
      };
    });
  });
}
