// Entry point for the animations. Run: node src/index.ts 2  (bun src/index.ts 2 also works)
// With no argument it asks for a day.

import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { ensureSize, warning, size } from "./animate/terminal.ts";
import { sgr, paint } from "./animate/palette.ts";

// One shape per day: need + animate(input). Adding a day means adding one line here.
const days = {
	1: () => import("./day1/animation.ts"),
	2: () => import("./day2/animation.ts"),
	3: () => import("./day3/animation.ts"),
	4: () => import("./day4/animation.ts"),
	5: () => import("./day5/animation.ts"),
	6: () => import("./day6/animation.ts"),
};

async function askDay(): Promise<number> {
	const fromArgv = process.argv[2];
	if (fromArgv !== undefined) return parseInt(fromArgv);

	// readFileSync(0) blocks until stdin is closed, so typing a day and pressing
	// Enter does nothing. readline resolves on the newline.
	const rl = createInterface({ input: process.stdin, output: process.stdout });
	const typed = (await rl.question(paint(sgr.ink, "Which day? ") + paint(sgr.dim, "(1-25) "))).trim();
	rl.close();
	return parseInt(typed);
}

async function main() {
	const day = await askDay();
	if (!Number.isInteger(day) || day < 1 || day > 25) {
		process.stdout.write(`Not a day number: ${day}\n`);
		process.exit(1);
	}

	const loader = days[day as keyof typeof days];
	if (loader === undefined) {
		process.stdout.write(`No animation for day ${day} yet. Days with one: ${Object.keys(days).join(", ")}\n`);
		process.exit(1);
	}

	const animation = await loader();
	const input = readFileSync(`src/day${day}/input.txt`, "utf8");
	if (input.trim().length === 0) {
		process.stdout.write(`src/day${day}/input.txt is empty. Fill it in first.\n`);
		process.exit(1);
	}

	// The size a day needs comes from its input, so read the input before checking.
	const need = animation.need(input);

	// ensureSize loops the warning until the terminal is big enough. If the size
	// cannot be read at all, looping forever would be a hang, so stop and say so.
	if (size() === undefined) {
		process.stdout.write(warning(need) + "\n");
		process.stdout.write(paint(sgr.dim, "Set COLUMNS and LINES, or run in a terminal that reports its size.\n"));
		process.exit(1);
	}
	ensureSize(need, 500);

	animation.animate(input);
}

main();
