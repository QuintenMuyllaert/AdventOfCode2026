//https://adventofcode.com/2026/day/6

import { box, status, pad, play } from "../animate/render.ts";
import { sgr, paint } from "../animate/palette.ts";
import { Airfield } from "./solve.ts";
import type { Size } from "../animate/terminal.ts";

// The grid is drawn one light per cell. A light is a digit when it is small enough to
// fit, and a dot when it is not, so a 41x41 grid stays readable. The highlighted light
// is the one the frame is about, drawn in the found colour. The cells are the grid's
// own 0..side-1 coordinates, so the placed map must be in those coordinates too.
function gridRows(placed: Map<number, [number, number]>, side: number, highlight: number | null): string[] {
	const byCell = new Map<string, number>();
	for (const [id, [r, c]] of placed) byCell.set(`${r},${c}`, id);

	const rows: string[] = [];
	for (let r = 0; r < side; r++) {
		let line = "";
		for (let c = 0; c < side; c++) {
			const id = byCell.get(`${r},${c}`);
			const text = id === undefined ? " " : id < 10 ? String(id) : ".";
			line += id === highlight ? paint(sgr.found, text) : paint(sgr.dim, text);
		}
		rows.push(line);
	}
	return rows;
}

export function need(input: string): Size {
	const airfield = new Airfield(input);
	// Box borders (2) + title + grid + status = 4 rows, plus the grid itself.
	return { width: airfield.side + 4, height: airfield.side + 6 };
}

export function animate(input: string): void {
	const airfield = new Airfield(input);
	const width = airfield.side + 4;
	const frames: string[][] = [];

	// Part 1: the middle is the light n - 1 steps from every corner.
	const centre = airfield.centre();
	const placed = airfield.place();
	frames.push(
		box(
			"Day 6 · airfield",
			[
				pad(paint(sgr.ink, `${airfield.count} lights in a ${airfield.side} by ${airfield.side} grid`), width - 4),
				...gridRows(placed, airfield.side, centre),
				status([[sgr.found, `the middle is light ${centre}`]]),
			],
			width,
		),
	);

	// Part 2: the grid is placed so lights 1, 2 and 3 land on the given coordinates.
	// The anchors are shown one at a time, then the whole grid in its orientation.
	// The grid is drawn in its own 0..side-1 coordinates, so the anchors are shown
	// as text, not as cells.
	const anchors: [number, number][] = [
		[47, 30],
		[29, 59],
		[56, 35],
	];
	const oriented = airfield.orient(anchors);

	for (const [index, id] of [1, 2, 3].entries()) {
		const target = anchors[index]!;
		frames.push(
			box(
				"Day 6 · orienting",
				[
					pad(paint(sgr.ink, `light ${id} goes at ${target[0]},${target[1]}`), width - 4),
					...gridRows(placed, airfield.side, id),
					status([[sgr.found, `anchor ${index + 1} of 3`]]),
				],
				width,
			),
		);
	}

	const target = oriented.get(2026);
	frames.push(
		box(
			"Day 6 · done",
			[
				pad(paint(sgr.ink, `light 2026 is at ${target![0]},${target![1]}`), width - 4),
				...gridRows(placed, airfield.side, 2026),
				status([[sgr.found, `coordinates ${target![0]},${target![1]}`]]),
			],
			width,
		),
	);

	// 8 fps so the grid is readable, and the last frame holds so the answer is.
	play(frames, 8, 3000);
}
