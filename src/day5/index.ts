//https://adventofcode.com/2026/day/5

import { describe, expect, test } from "bun:test";
import { Microwave } from "./solve.ts";

describe("Part 1", () => {
	test("Example buttons reach 22 numbers summing to 4268", async () => {
		const { default: example } = await import("./example.txt");
		const microwave = new Microwave(example);

		const reachable = microwave.reachable(3);
		expect(reachable.length).toEqual(22);
		expect(microwave.sum(3)).toEqual(4268);
	});

	test("The example reaches the numbers the puzzle lists", async () => {
		const { default: example } = await import("./example.txt");
		const microwave = new Microwave(example);

		// 0 is reachable with no presses, and 999 with three [9] presses.
		expect(microwave.reachable(3)).toContain(0);
		expect(microwave.reachable(3)).toContain(999);
		expect(microwave.reachable(3)).toContain(729);
	});

	test("Zero presses reaches only zero", async () => {
		const { default: example } = await import("./example.txt");
		const microwave = new Microwave(example);

		expect(microwave.reachable(0)).toEqual([0]);
		expect(microwave.sum(0)).toEqual(0);
	});

	test("One press reaches the buttons applied to zero", async () => {
		const microwave = new Microwave("[9] [*9] [/2] [1->9] [oct] [bksp]");

		// [9] turns 0 into 9; [*9], [/2], [1->9], [oct] and [bksp] all leave 0 at 0.
		expect(microwave.reachable(1)).toEqual([0, 9]);
	});

	test("Append replaces a screen showing zero", () => {
		const microwave = new Microwave("[3]");

		expect(microwave.press(0, microwave.buttonAt(0))).toEqual(3);
		expect(microwave.press(3, microwave.buttonAt(0))).toEqual(33);
	});

	test("Multiply leaves zero at zero", () => {
		const microwave = new Microwave("[*11]");

		expect(microwave.press(0, microwave.buttonAt(0))).toEqual(0);
		expect(microwave.press(123, microwave.buttonAt(0))).toEqual(1353);
	});

	test("Divide rounds down", () => {
		const microwave = new Microwave("[/7]");

		expect(microwave.press(118, microwave.buttonAt(0))).toEqual(16);
		expect(microwave.press(16, microwave.buttonAt(0))).toEqual(2);
	});

	test("Replace swaps every instance of a digit", () => {
		const microwave = new Microwave("[1->8]");

		expect(microwave.press(101, microwave.buttonAt(0))).toEqual(808);
		expect(microwave.press(0, new Microwave("[0->8]").buttonAt(0))).toEqual(8);
	});

	test("Octal reads the digits of the base 8 value", () => {
		const microwave = new Microwave("[oct]");

		expect(microwave.press(123, microwave.buttonAt(0))).toEqual(173);
		expect(microwave.press(173, microwave.buttonAt(0))).toEqual(255);
	});

	test("Backspace leaves a single digit at zero", () => {
		const microwave = new Microwave("[bksp]");

		expect(microwave.press(26, microwave.buttonAt(0))).toEqual(2);
		expect(microwave.press(2, microwave.buttonAt(0))).toEqual(0);
		expect(microwave.press(0, microwave.buttonAt(0))).toEqual(0);
	});

	test("Every button is parsed from its token", () => {
		const microwave = new Microwave("[1] [*2] [/3] [4->5] [oct] [bksp]");

		expect(microwave.count).toEqual(6);
		expect(microwave.press(0, microwave.buttonAt(0))).toEqual(1);
		expect(microwave.press(5, microwave.buttonAt(1))).toEqual(10);
		expect(microwave.press(9, microwave.buttonAt(2))).toEqual(3);
		expect(microwave.press(44, microwave.buttonAt(3))).toEqual(55);
		expect(microwave.press(8, microwave.buttonAt(4))).toEqual(10);
		expect(microwave.press(12, microwave.buttonAt(5))).toEqual(1);
	});

	test("Input", async () => {
		const { default: input } = await import("./input.txt");
		const microwave = new Microwave(input);

		console.log(`Part 1 answer is ${microwave.sum(3)}`);
	});
});
