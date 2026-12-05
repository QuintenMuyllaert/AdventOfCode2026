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

	// 12 fps so each barcode is readable, and the last frame holds so the answer is.
	play(frames, 12, 3000);
}
