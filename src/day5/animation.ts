//https://adventofcode.com/2026/day/5

import { box, status, pad, play } from "../animate/render.ts";
import { sgr, paint } from "../animate/palette.ts";
import { Microwave, type Button } from "./solve.ts";
import type { Size } from "../animate/terminal.ts";

// The six buttons, named the way the puzzle names them.
function label(button: Button): string {
	switch (button.kind) {
		case "append":
			return `[${button.a}]`;
		case "mul":
			return `[*${button.a}]`;
		case "div":
			return `[/A${button.a}]`.replace("A", "");
		case "replace":
			return `[${button.a}->${button.b}]`;
		case "oct":
			return "[oct]";
		case "bksp":
			return "[bksp]";
	}
}

export function need(input: string): Size {
	const microwave = new Microwave(input);
	// Box borders (2) + title + screen + pressed + status = 5 rows. The box stays at
	// the default width: the buttons are named one per frame, not laid out in a row.
	return { width: 60, height: 20 };
}

export function animate(input: string): void {
	const microwave = new Microwave(input);
	const width = 60;
	const frames: string[][] = [];

	frames.push(
		box(
			"Day 5 · microwave",
			[
				pad(paint(sgr.ink, `${microwave.count} buttons, at most three presses`), width - 4),
				pad(paint(sgr.dim, "the screen starts at 0"), width - 4),
				pad(paint(sgr.dim, "a press appends, multiplies, divides, replaces,"), width - 4),
				pad(paint(sgr.dim, "reads octal, or backspaces"), width - 4),
				status([[sgr.ink, "press print"]]),
			],
			width,
		),
	);

	// Walk the breadth-first tree: every value reached in three presses, in the order
	// the search finds them, with the button that got there.
	const buttons: Button[] = [];
	for (let i = 0; i < microwave.count; i++) buttons.push(microwave.buttonAt(i));

	const seen = new Map<number, Button | null>([[0, null]]);
	let frontier: number[] = [0];
	const steps: { value: number; button: Button | null }[] = [];

	for (let depth = 0; depth < 3; depth++) {
		const next: number[] = [];
		for (const value of frontier) {
			for (const button of buttons) {
				const result = microwave.press(value, button);
				if (seen.has(result)) continue;
				seen.set(result, button);
				next.push(result);
				steps.push({ value: result, button });
			}
		}
		frontier = next;
	}

	for (const [index, step] of steps.entries()) {
		frames.push(
			box(
				"Day 5 · pressing",
				[
					pad(paint(sgr.ink, `screen ${step.value}`), width - 4),
					pad(paint(sgr.found, `pressed ${step.button === null ? "(none)" : label(step.button)}`), width - 4),
					pad(paint(sgr.dim, `press ${index + 1} of ${steps.length}`), width - 4),
					status([
						[sgr.ink, `${seen.size} distinct`],
						[sgr.ink, `${microwave.count} buttons`],
					]),
				],
				width,
			),
		);
	}

	frames.push(
		box(
			"Day 5 · done",
			[
				pad(paint(sgr.ink, `${seen.size} numbers reachable in three presses`), width - 4),
				pad(paint(sgr.dim, "each distinct number counted once"), width - 4),
				status([[sgr.found, `sum ${microwave.sum(3)}`]]),
			],
			width,
		),
	);

	// Part 2: any number of presses, and the screen holds at most four digits. A press
	// that would push the value past four digits does nothing, so the search is finite.
	const allSeen = new Map<number, Button | null>([[0, null]]);
	const allQueue: number[] = [0];
	const allSteps: { value: number; button: Button | null }[] = [];

	for (let head = 0; head < allQueue.length; head++) {
		const value = allQueue[head];
		if (value === undefined) continue;
		for (const button of buttons) {
			const result = microwave.press(value, button);
			if (result > Microwave.MAX) continue;
			if (allSeen.has(result)) continue;
			allSeen.set(result, button);
			allQueue.push(result);
			allSteps.push({ value: result, button });
		}
	}

	// 8567 numbers is too many frames to watch, so show every 100th and the last.
	const stride = Math.max(1, Math.floor(allSteps.length / 60));
	for (let i = 0; i < allSteps.length; i += stride) {
		const step = allSteps[i];
		if (step === undefined) continue;
		frames.push(
			box(
				"Day 5 · any presses",
				[
					pad(paint(sgr.ink, `screen ${step.value}`), width - 4),
					pad(paint(sgr.found, `pressed ${step.button === null ? "(none)" : label(step.button)}`), width - 4),
					pad(paint(sgr.dim, `press ${i + 1} of ${allSteps.length}`), width - 4),
					status([
						[sgr.ink, `${allSeen.size} distinct`],
						[sgr.ink, `cap ${Microwave.MAX}`],
					]),
				],
				width,
			),
		);
	}

	frames.push(
		box(
			"Day 5 · done",
			[
				pad(paint(sgr.ink, `${allSeen.size} numbers reachable in any presses`), width - 4),
				pad(paint(sgr.dim, "the screen holds at most four digits"), width - 4),
				pad(paint(sgr.dim, "a press past four digits does nothing"), width - 4),
				status([[sgr.found, `sum ${microwave.sumAll()}`]]),
			],
			width,
		),
	);

	// 12 fps so each press is readable, and the last frame holds so the answer is.
	play(frames, 12, 3000);
}
