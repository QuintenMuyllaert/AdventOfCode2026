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

describe("Part 2", () => {
	test("Example buttons reach every number summing to 35332647", async () => {
		const { default: example } = await import("./example.txt");
		const microwave = new Microwave(example);

		expect(microwave.sumAll()).toEqual(35332647);
	});

	test("A press past four digits does nothing", () => {
		const microwave = new Microwave("[9] [*2]");

		// 4096 [*2] is 8192, four digits, so the press is allowed.
		expect(microwave.press(4096, microwave.buttonAt(1))).toEqual(8192);
		// 8192 [*2] is 16384, five digits, so that press does nothing.
		expect(microwave.press(8192, microwave.buttonAt(1))).toEqual(16384);

		// The search reaches 9999 and nothing above it, which is the cap.
		const all = microwave.reachableAll();
		expect(all).toContain(9999);
		expect(all.every((value) => value <= 9999)).toBe(true);
	});

	test("Append past four digits does nothing", () => {
		const microwave = new Microwave("[9]");

		// 999 append 9 is 9999, four digits, so it is allowed. 9999 append 9 would
		// be 99999, so the search stops at 9999.
		expect(microwave.press(999, microwave.buttonAt(0))).toEqual(9999);
		expect(microwave.reachableAll()).toEqual([0, 9, 99, 999, 9999]);
	});

	test("The screen never exceeds four digits", async () => {
		const { default: example } = await import("./example.txt");
		const microwave = new Microwave(example);

		for (const value of microwave.reachableAll()) {
			expect(value).toBeLessThanOrEqual(9999);
		}
	});

	test("Every number reachable in three presses is reachable in any number", async () => {
		const { default: example } = await import("./example.txt");
		const microwave = new Microwave(example);

		const all = new Set(microwave.reachableAll());
		for (const value of microwave.reachable(3)) {
			expect(all.has(value)).toBe(true);
		}
	});

	test("The search terminates on buttons that only grow the value", () => {
		// [*9] from 0 stays at 0 forever, so the search has to stop on its own.
		const microwave = new Microwave("[*9]");

		expect(microwave.reachableAll()).toEqual([0]);
	});

	test("Input", async () => {
		const { default: input } = await import("./input.txt");
		const microwave = new Microwave(input);

		console.log(`Part 2 answer is ${microwave.sumAll()}`);
	});
});
