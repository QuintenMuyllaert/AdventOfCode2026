//https://adventofcode.com/2026/day/4

import { box, status, pad, play } from "../animate/render.ts";
import { sgr, colorOf, paint } from "../animate/palette.ts";
import { Barcodes } from "./solve.ts";
import type { Size } from "../animate/terminal.ts";

// The printer repeats the program and cuts it at the barcode length, so position i of
// the output is program[i mod k]. The frame shows the program, then the printed output
// with the known colors in their own color and the illegible ones dim.
function printedRow(barcode: string, program: string): string {
	let out = "";
	for (let i = 0; i < barcode.length; i++) {
		const want = barcode[i];
		const got = program[i % program.length];
		if (want === undefined || want === "?") {
			out += paint(sgr.dim, got ?? "?");
		} else {
			out += paint(colorOf(want), want);
		}
	}
	return out;
}

function programRow(program: string): string {
	let out = "";
	for (const ch of program) out += paint(colorOf(ch), ch);
	return out;
}

// Part 2's barcode is 20000 characters, far too long for a box, so the frame shows a
// window of the printed output and the position it starts at. The window slides, which
// is what makes the repeat visible.
function windowRow(barcode: string, program: string, start: number, span: number): string {
	let out = "";
	for (let i = start; i < Math.min(start + span, barcode.length); i++) {
		const want = barcode[i];
		const got = program[i % program.length];
		if (want === undefined || want === "?") {
			out += paint(sgr.dim, got ?? "?");
		} else {
			out += paint(colorOf(want), want);
		}
	}
	return out;
}

export function need(input: string): Size {
	const barcodes = new Barcodes(input);
	const longest = Math.max(...barcodes.lengths(), 1);
	// Box borders (2) + title + program + printed + status = 5 rows.
	return { width: Math.max(60, longest + 4), height: 20 };
}

export function animate(input: string): void {
	const barcodes = new Barcodes(input);
	const width = Math.max(60, Math.max(...barcodes.lengths()) + 4);
	const frames: string[][] = [];
	let running = 0;

	frames.push(
		box(
			"Day 4 · barcodes",
			[
				pad(paint(sgr.ink, `${barcodes.count} barcodes to reprint`), width - 4),
				pad(paint(sgr.dim, "the printer repeats one program"), width - 4),
				pad(paint(sgr.dim, "until the barcode length is reached"), width - 4),
				pad(paint(sgr.dim, "a ? is a color that could not be read"), width - 4),
				status([[sgr.ink, "press print"]]),
			],
			width,
		),
	);

	for (let i = 0; i < barcodes.count; i++) {
		const barcode = barcodes.barcodeAt(i);
		const program = barcodes.program(barcode);
		const k = program.length;

		frames.push(
			box(
				"Day 4 · printing",
				[
					pad(paint(sgr.ink, `barcode ${i + 1} of ${barcodes.count}  length ${barcode.length}`), width - 4),
					pad(paint(sgr.ink, "program ") + programRow(program), width - 4),
					pad(paint(sgr.ink, "printed ") + printedRow(barcode, program), width - 4),
					status([
						[sgr.found, `${k} instruction${k === 1 ? "" : "s"}`],
						[sgr.ink, `total ${running}`],
					]),
				],
				width,
			),
		);

		running += k;
	}

	frames.push(
		box(
			"Day 4 · done",
			[
				pad(paint(sgr.ink, `reprinted ${barcodes.count} barcodes`), width - 4),
				pad(paint(sgr.dim, "every program is the shortest that"), width - 4),
				pad(paint(sgr.dim, "reproduces its barcode"), width - 4),
				pad(paint(sgr.dim, "positions congruent mod k share one instruction"), width - 4),
				status([[sgr.found, `total ${barcodes.total()}`]]),
			],
			width,
		),
	);

	// Part 2: the document is one barcode with stray newlines in it. The program is
	// found once, then the window slides along the printed output so the repeat shows.
	const barcode = barcodes.joined();
	const program = barcodes.program(barcode);
	const k = program.length;
	const span = Math.min(width - 10, 48);
	const steps = Math.min(40, Math.max(1, Math.floor(barcode.length / span)));

	frames.push(
		box(
			"Day 4 · one barcode",
			[
				pad(paint(sgr.ink, `the newlines were stray: one barcode of ${barcode.length}`), width - 4),
				pad(paint(sgr.dim, "positions congruent mod k share one instruction"), width - 4),
				pad(paint(sgr.ink, `program is ${k} instructions long`), width - 4),
				status([[sgr.found, `${k} instructions`]]),
			],
			width,
		),
	);

	for (let s = 0; s < steps; s++) {
		const start = Math.floor((barcode.length - span) * (s / Math.max(1, steps - 1)));
		frames.push(
			box(
				"Day 4 · printing",
				[
					pad(paint(sgr.ink, `positions ${start} to ${Math.min(start + span, barcode.length)} of ${barcode.length}`), width - 4),
					pad(paint(sgr.ink, "printed ") + windowRow(barcode, program, start, span), width - 4),
					status([
						[sgr.found, `${k} instructions`],
						[sgr.ink, `repeat ${Math.floor(start / k) + 1}`],
					]),
				],
				width,
			),
		);
	}

	frames.push(
		box(
			"Day 4 · done",
			[
				pad(paint(sgr.ink, `one barcode of ${barcode.length} characters`), width - 4),
				pad(paint(sgr.dim, "the shortest program that reproduces it"), width - 4),
				pad(paint(sgr.dim, "positions congruent mod k share one instruction"), width - 4),
				status([[sgr.found, `${k} instructions`]]),
			],
			width,
		),
	);

	// 12 fps so each barcode is readable, and the last frame holds so the answer is.
	play(frames, 12, 3000);
}
