//https://adventofcode.com/2026/day/1

import { box, status, pad, play } from "../animate/render.ts";
import { sgr, paint } from "../animate/palette.ts";
import { Inventory } from "./solve.ts";
import type { Size } from "../animate/terminal.ts";

const BAR_WIDTH = 24;
const SHOWN = 10;

function bars(inv: Inventory, highlight: Set<number>): string[] {
	const ranked = inv.ranked(false).slice(0, SHOWN);
	const max = ranked[0]?.[1] ?? 1;
	const lines: string[] = [];

	for (const [id, count] of ranked) {
		const len = Math.round((count / max) * BAR_WIDTH);
		const code = highlight.has(id) ? sgr.found : sgr.ink;
		const label = highlight.has(id) ? "✓" : " ";
		lines.push(pad(paint(code, `${label} ${String(id).padStart(3)} `) + paint(code, "█".repeat(len)), BAR_WIDTH + 8));
	}

	return lines;
}

export function need(input: string): Size {
	return { width: 60, height: 20 };
}

export function animate(input: string): void {
	const lines = input
		.trim()
		.split("\n")
		.filter((line) => line.length > 0);
	const chunk = Math.max(1, Math.ceil(lines.length / 60));
	const frames: string[][] = [];

	for (let end = chunk; end <= lines.length; end += chunk) {
		const inv = new Inventory();
		inv.count(lines.slice(0, end).join("\n"));
		frames.push(box("Day 1 · counting IDs", [pad(paint(sgr.ink, `counted ${end} of ${lines.length} lines`), 56), ...bars(inv, new Set())]));
	}

	const inv = new Inventory();
	inv.count(input);
	const top = inv.mostCommon(3);
	const bottom = inv.leastCommon(3);

	frames.push(
		box("Day 1 · three most common", [
			pad(paint(sgr.ink, `top 3: ${top.join(", ")}`), 56),
			...bars(inv, new Set(top)),
			status([
				[sgr.found, `product ${top.reduce((a, b) => a * b, 1)}`],
				[sgr.ink, `${inv.distinct} distinct IDs`],
			]),
		]),
	);

	frames.push(
		box("Day 1 · three least common", [
			pad(paint(sgr.ink, `bottom 3: ${bottom.join(", ")}`), 56),
			...bars(inv, new Set(bottom)),
			status([
				[sgr.found, `product ${bottom.reduce((a, b) => a * b, 1)}`],
				[sgr.ink, `${inv.distinct} distinct IDs`],
			]),
		]),
	);

	// 12 fps for the counting, then the last two frames hold so the answers are readable.
	play(frames, 12, 3000);
}
