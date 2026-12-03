//https://adventofcode.com/2026/day/3

import { box, status, pad, play } from "../animate/render.ts";
import { sgr, tree, ground, gold, red, lime, gray, paint } from "../animate/palette.ts";
import { Forest } from "./solve.ts";
import type { Size } from "../animate/terminal.ts";

// The whole map is drawn in every frame. A tree is always #, so colour is the only thing
// carrying state. Priority, highest first:
//   1. corner of the square being shown  -> gold #
//   2. side of the square being shown    -> red # on a tree, red o on ground
//   3. corner of a square shown earlier  -> lime #
//   4. side of a square shown earlier    -> gray # on a tree, gray + on ground
//   5. tree not in any square            -> green #
//   6. ground                            -> dim .
//
// Rule 3 is the reading I chose: every tree that has been part of a square sits on that
// square's outline, so rules 3 and 4 collide everywhere. Corners turn lime, line cells
// stay gray. If you want all visited trees lime, drop rule 3.
const MAX_FRAMES = 300;

function area(corners: [number, number][]): number {
	const [r1, c1] = corners[0]!;
	const [r2, c2] = corners[1]!;
	return (r2 - r1) ** 2 + (c2 - c1) ** 2;
}

// A side vector like (1,2) has length sqrt(5), so no lattice cell sits between its
// corners. Sampling the segment and rounding each sample to a cell gives the staircase
// of cells the line passes through.
function sideCells(a: [number, number], b: [number, number]): Set<string> {
	const dr = b[0] - a[0];
	const dc = b[1] - a[1];
	const steps = Math.ceil(Math.hypot(dr, dc) * 2) + 1;
	const cells = new Set<string>();
	for (let i = 0; i <= steps; i++) {
		const t = i / steps;
		cells.add(`${Math.round(a[0] + dr * t)},${Math.round(a[1] + dc * t)}`);
	}
	return cells;
}

function outlineCells(corners: [number, number][]): Set<string> {
	const cells = new Set<string>();
	for (let i = 0; i < corners.length; i++) {
		const a = corners[i]!;
		const b = corners[(i + 1) % corners.length]!;
		for (const cell of sideCells(a, b)) cells.add(cell);
	}
	return cells;
}

// Indexing a split() result gives number | undefined under noUncheckedIndexedAccess,
// so parsing a "r,c" key goes through this.
function parseKey(key: string): [number, number] {
	const parts = key.split(",").map(Number);
	const r = parts[0];
	const c = parts[1];
	if (r === undefined || c === undefined) throw `Bad key ${key}`;
	return [r, c];
}

function frameRows(
	grid: string[],
	currentOutline: Set<string>,
	currentCorners: Set<string>,
	pastOutline: Set<string>,
	pastCorners: Set<string>,
	width: number,
): string[] {
	const rows: string[] = [];

	for (let r = 0; r < grid.length; r++) {
		let line = "";
		for (let c = 0; c < width; c++) {
			const key = `${r},${c}`;
			const isTree = grid[r]?.[c] === "#";

			if (currentCorners.has(key)) {
				line += paint(gold, "#");
			} else if (currentOutline.has(key)) {
				line += paint(red, isTree ? "#" : "o");
			} else if (pastCorners.has(key)) {
				line += paint(lime, "#");
			} else if (pastOutline.has(key)) {
				line += paint(gray, isTree ? "#" : "+");
			} else if (isTree) {
				line += paint(tree, "#");
			} else {
				line += paint(ground, ".");
			}
		}
		rows.push(line);
	}

	return rows;
}

export function need(input: string): Size {
	const forest = new Forest(input);
	// Box borders (2) + title + status = 4 rows, and the same for columns.
	return { width: forest.width + 4, height: forest.height + 4 };
}

export function animate(input: string): void {
	const forest = new Forest(input);
	const grid = forest.grid;
	const squares = forest.findSquares(true).sort((a, b) => area(a) - area(b));
	const width = forest.width + 4;
	const frames: string[][] = [];

	const cornerSet = (corners: [number, number][]) => new Set(corners.map(([r, c]) => `${r},${c}`));

	frames.push(
		box(
			"Day 3 · map",
			[
				pad(paint(sgr.ink, `${forest.height} rows × ${forest.width} columns`), width - 4),
				...frameRows(grid, new Set(), new Set(), new Set(), new Set(), forest.width),
				status([[sgr.ink, `${squares.length} squares found`]]),
			],
			width,
		),
	);

	const shown = squares.slice(0, MAX_FRAMES);
	const pastOutline = new Set<string>();
	const pastCorners = new Set<string>();

	for (let i = 0; i < shown.length; i++) {
		const square = shown[i]!;
		const outline = outlineCells(square);
		frames.push(
			box(
				"Day 3 · squares",
				[
					pad(paint(sgr.ink, `square ${i + 1} of ${squares.length}  area ${area(square)}`), width - 4),
					...frameRows(grid, outline, cornerSet(square), pastOutline, pastCorners, forest.width),
					status([
						[sgr.found, `corners ${square.map(([r, c]) => `${r},${c}`).join(" ")}`],
						[sgr.ink, `showing ${Math.min(shown.length, squares.length)} of ${squares.length}`],
					]),
				],
				width,
			),
		);

		for (const key of outline) pastOutline.add(key);
		for (const key of cornerSet(square)) pastCorners.add(key);
	}

	// The last square turns gray too: it is moved into the past sets, so nothing is
	// current in the final frame.
	const largest = squares[squares.length - 1]!;
	for (const key of outlineCells(largest)) pastOutline.add(key);
	for (const key of cornerSet(largest)) pastCorners.add(key);

	frames.push(
		box(
			"Day 3 · all shown",
			[
				pad(paint(sgr.ink, `area ${area(largest)}  last square`), width - 4),
				...frameRows(grid, new Set(), new Set(), pastOutline, pastCorners, forest.width),
				status([
					[sgr.found, `${forest.countSquares()} grid-aligned`],
					[sgr.found, `${forest.countRotatedSquares()} any rotation`],
				]),
			],
			width,
		),
	);

	// 4 fps so each square is readable, and the last frame holds so the answer is.
	play(frames, 4, 3000);
}
