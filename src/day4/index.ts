//https://adventofcode.com/2026/day/4

import { describe, expect, test } from "bun:test";
import { Barcodes } from "./solve.ts";

describe("Part 1", () => {
	test("Example list totals 16", async () => {
		const { default: example } = await import("./example.txt");
		const barcodes = new Barcodes(example);

		// rgbrgbrgbr -> 3, ?rv -> 2, o??v???y -> 5, ??bg?v?? -> 4, ??b????? -> 1, ??? -> 1.
		expect(barcodes.minInstructions("rgbrgbrgbr")).toEqual(3);
		expect(barcodes.minInstructions("?rv")).toEqual(2);
		expect(barcodes.minInstructions("o??v???y")).toEqual(5);
		expect(barcodes.minInstructions("??bg?v??")).toEqual(4);
		expect(barcodes.minInstructions("??b?????")).toEqual(1);
		expect(barcodes.minInstructions("???")).toEqual(1);
		expect(barcodes.total()).toEqual(16);
	});

	test("One instruction covers a barcode of one color", () => {
		const barcodes = new Barcodes("");

		expect(barcodes.minInstructions("rrrr")).toEqual(1);
	});

	test("A fully illegible barcode needs one instruction", () => {
		const barcodes = new Barcodes("");

		expect(barcodes.minInstructions("?????")).toEqual(1);
	});

	test("Two different colors need two instructions", () => {
		const barcodes = new Barcodes("");

		expect(barcodes.minInstructions("ro")).toEqual(2);
	});

	test("A single color needs one instruction however long", () => {
		const barcodes = new Barcodes("");

		expect(barcodes.minInstructions("vvvvvvvv")).toEqual(1);
	});

	test("Positions congruent mod k share an instruction", () => {
		const barcodes = new Barcodes("");

		// r?r: positions 0 and 2 are both r, so one instruction r prints rrr.
		expect(barcodes.minInstructions("r?r")).toEqual(1);
	});

	test("A conflict between congruent positions forces a longer program", () => {
		const barcodes = new Barcodes("");

		// rgbrgbx: x breaks the period of 3, so the program has to be the whole thing.
		expect(barcodes.minInstructions("rgbrgbx")).toEqual(7);
	});

	test("An empty barcode needs no instructions", () => {
		const barcodes = new Barcodes("");

		expect(barcodes.minInstructions("")).toEqual(0);
	});

	test("Input", async () => {
		const { default: input } = await import("./input.txt");
		const barcodes = new Barcodes(input);

		console.log(`Part 1 answer is ${barcodes.total()}`);
	});
});

describe("Part 2", () => {
	test("Removing the newlines leaves one barcode", async () => {
		const { default: example } = await import("./example.txt");
		const barcodes = new Barcodes(example);

		// The part 2 document is a different shape from the part 1 list, so this is
		// checked against the string the puzzle prints.
		const doc = new Barcodes("rro??\n?g\n?g???\n??r?????\n??g?\n??\nyy?v?o\n???v\nb?g??\n?y??v?or\n????r?o\n??\n?????\n?r??v?r");
		expect(doc.joined()).toEqual("rro???g?g?????r???????g???yy?v?o???vb?g???y??v?or????r?o????????r??v?r");
	});

	test("The joined barcode needs 16 instructions", async () => {
		const doc = new Barcodes("rro??\n?g\n?g???\n??r?????\n??g?\n??\nyy?v?o\n???v\nb?g??\n?y??v?or\n????r?o\n??\n?????\n?r??v?r");

		expect(doc.minInstructions(doc.joined())).toEqual(16);
	});

	test("The program reproduces the barcode", async () => {
		const { default: example } = await import("./example.txt");
		const barcodes = new Barcodes(example);

		// rgb repeated and cut at 10 is rgbrgbrgbr, which is the barcode.
		expect(barcodes.program("rgbrgbrgbr")).toEqual("rgb");
		expect(barcodes.printed("rgbrgbrgbr")).toEqual("rgbrgbrgbr");
	});

	test("A printed barcode matches every known position", async () => {
		const { default: example } = await import("./example.txt");
		const barcodes = new Barcodes(example);

		for (const line of example.trim().split("\n")) {
			const printed = barcodes.printed(line);
			expect(printed.length).toEqual(line.length);
			for (let i = 0; i < line.length; i++) {
				const want = line[i];
				if (want === undefined || want === "?") continue;
				expect(printed[i]).toEqual(want);
			}
		}
	});

	test("The joined barcode is reproduced at every known position", async () => {
		const doc = new Barcodes("rro??\n?g\n?g???\n??r?????\n??g?\n??\nyy?v?o\n???v\nb?g??\n?y??v?or\n????r?o\n??\n?????\n?r??v?r");
		const barcode = doc.joined();
		const printed = doc.printed(barcode);

		expect(printed.length).toEqual(barcode.length);
		for (let i = 0; i < barcode.length; i++) {
			const want = barcode[i];
			if (want === undefined || want === "?") continue;
			expect(printed[i]).toEqual(want);
		}
	});

	test("The program is never longer than the barcode", async () => {
		const { default: example } = await import("./example.txt");
		const barcodes = new Barcodes(example);

		for (const line of example.trim().split("\n")) {
			expect(barcodes.program(line).length).toBeLessThanOrEqual(line.length);
		}
	});

	test("Input", async () => {
		const { default: input } = await import("./input.txt");
		const barcodes = new Barcodes(input);

		console.log(`Part 2 answer is ${barcodes.minInstructions(barcodes.joined())}`);
	});
});
