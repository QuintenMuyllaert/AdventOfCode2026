//https://adventofcode.com/2026/day/2

import { box, status, pad, play } from "../animate/render.ts";
import { sgr, colorOf, waypointAt, paint } from "../animate/palette.ts";
import { Robot, RearrangedRobot, WAYPOINTS } from "./solve.ts";
import type { Size } from "../animate/terminal.ts";

// The ring repeats every 6, so a window around the robot shows the pattern.
// ((n % 6) + 6) % 6 keeps negative offsets positive, which plain % does not.
function ring(pos: number, window: number): string {
	const out: string[] = [];
	for (let i = -window; i <= window; i++) {
		const idx = (((pos + i) % 6) + 6) % 6;
		const ch = waypointAt(idx);
		out.push(i === 0 ? paint(sgr.accent, ch.toUpperCase()) : paint(colorOf(ch), ch));
	}
	return out.join("");
}

export function need(input: string): Size {
	return { width: 60, height: 20 };
}

export function animate(input: string): void {
	const program = input.trim();
	const frames: string[][] = [];

	const robot = new Robot();
	frames.push(
		box("Day 2 · robot", [
			pad(paint(sgr.ink, `total ${robot.distance}`), 56),
			ring(robot.position, 24),
			status([
				[sgr.ink, "start on red"],
				[sgr.ink, `${program.length} instructions`],
			]),
		]),
	);

	for (const color of program) {
		const dist = robot.distanceTo(color);
		robot.move(color);
		frames.push(
			box("Day 2 · robot", [
				pad(paint(sgr.ink, "instruction ") + paint(colorOf(color), color) + paint(sgr.ink, `  distance ${dist}  total ${robot.distance}`), 56),
				ring(robot.position, 24),
				status([
					[sgr.found, `landed on ${waypointAt(robot.position)}`],
					[sgr.ink, `pos ${robot.position}`],
				]),
			]),
		);
	}

	// Part 2: at each step, pick the available color that moves furthest.
	const rearranged = new RearrangedRobot();
	const counts = new Map<string, number>();
	for (const ch of program) counts.set(ch, (counts.get(ch) ?? 0) + 1);

	frames.push(
		box("Day 2 · rearranged", [
			pad(paint(sgr.ink, "choosing the furthest available color"), 56),
			ring(rearranged.position, 24),
			status([[sgr.ink, `${program.length} instructions`]]),
		]),
	);

	for (let i = 0; i < program.length; i++) {
		let best = "";
		let bestDist = -1;
		for (const ch of WAYPOINTS) {
			if ((counts.get(ch) ?? 0) === 0) continue;
			const d = rearranged.distanceTo(ch);
			if (d > bestDist) {
				bestDist = d;
				best = ch;
			}
		}
		counts.set(best, (counts.get(best) ?? 0) - 1);
		rearranged.move(best);

		frames.push(
			box("Day 2 · rearranged", [
				pad(paint(sgr.ink, "chose ") + paint(colorOf(best), best) + paint(sgr.ink, `  distance ${bestDist}  total ${rearranged.distance}`), 56),
				ring(rearranged.position, 24),
				status([
					[sgr.best, `furthest ${bestDist}`],
					[sgr.ink, `pos ${rearranged.position}`],
				]),
			]),
		);
	}

	// 1069 instructions per part is 2140 frames; 40 fps keeps it under a minute.
	play(frames, 40, 3000);
}
