// Terminal size. process.stdout.columns is undefined off a TTY and 0 under a pty with no
// size set, so the sources are tried in order: the TTY, then COLUMNS/LINES, then stty.

import { execSync } from "node:child_process";
import { sleep } from "./sleep.ts";

// The box is 60 columns wide; 20 rows is the box plus the status line plus room for the
// warning. A day that needs more asks for more.
export const MIN_WIDTH = 60;
export const MIN_HEIGHT = 20;

export type Size = { width: number; height: number };

export function size(): Size | undefined {
	const cols = process.stdout.columns;
	const rows = process.stdout.rows;
	if (cols && rows) return { width: cols, height: rows };

	const envC = parseInt(process.env.COLUMNS ?? "");
	const envL = parseInt(process.env.LINES ?? "");
	if (Number.isFinite(envC) && Number.isFinite(envL)) return { width: envC, height: envL };

	try {
		const out = execSync("stty size < /dev/tty", { stdio: ["pipe", "pipe", "pipe"] }).toString();
		const [rowsStr, colsStr] = out.trim().split(" ");
		const r = parseInt(rowsStr ?? "");
		const c = parseInt(colsStr ?? "");
		if (Number.isFinite(r) && Number.isFinite(c) && r > 0 && c > 0) {
			return { width: c, height: r };
		}
	} catch {
		// No tty, so stty has nothing to report.
	}

	return undefined;
}

export function warning(need: Size, here?: Size): string {
	const current = here === undefined ? "unknown" : `${here.width}x${here.height}`;
	return `current terminal is ${current} needs to be at least ${need.width}x${need.height}`;
}

// Loop the warning until the terminal is big enough. Polling re-reads the size, which is
// how a resize mid-run gets picked up. The size source is a parameter so a test can flip
// it mid-loop; Bun.sleepSync blocks, so a timer cannot change the size.
export function ensureSize(need: Size, pollMs = 500, sizeFn: () => Size | undefined = size): void {
	while (true) {
		const here = sizeFn();
		if (here !== undefined && here.width >= need.width && here.height >= need.height) return;
		process.stdout.write(warning(need, here) + "\n");
		sleep(pollMs);
	}
}
