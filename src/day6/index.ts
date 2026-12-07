//https://adventofcode.com/2026/day/6

import { describe, expect, test } from "bun:test";
import { Airfield } from "./solve.ts";

describe("Part 1", () => {
	test("Example manual has light 6 in the middle", async () => {
		const { default: example } = await import("./example.txt");
		const airfield = new Airfield(example);

		expect(airfield.count).toEqual(9);
		expect(airfield.side).toEqual(3);
		expect(airfield.centre()).toEqual(6);
	});

	test("Connections are not directional", () => {
		// 1-2 and 2-1 describe the same wire, so the light count does not change.
		// Both manuals describe a 2x2 grid: 1-2, 2-3, 3-4, 4-1.
		const one = new Airfield("1-2,4\n2-3\n3-4,1");
		const two = new Airfield("1-2,4\n2-3\n3-4,1\n4-1,2");

		expect(one.count).toEqual(two.count);
		expect(one.count).toEqual(4);
	});

	test("A light listed on both sides of a wire is counted once", () => {
		// 1-2 and 2-1 are the same wire, so listing it twice adds no light.
		const airfield = new Airfield("1-2,4\n2-3,1\n3-4\n4-1,2");

		expect(airfield.count).toEqual(4);
	});

	test("The example has four corners", async () => {
		const { default: example } = await import("./example.txt");
		const airfield = new Airfield(example);

		expect(airfield.corners().length).toEqual(4);
	});

	test("A non-square manual is rejected", () => {
		// Three lights cannot be a square grid.
		expect(() => new Airfield("1-2\n2-3\n3-1")).toThrow("3 lights is not a square");
	});

	test("Input", async () => {
		const { default: input } = await import("./input.txt");
		const airfield = new Airfield(input);

		console.log(`Part 1 answer is ${airfield.centre()}`);
	});
});

describe("Part 2", () => {
	test("The example places light 7 at 12,22", async () => {
		const { default: example } = await import("./example.txt");
		const airfield = new Airfield(example);

		// The puzzle places 1 at 11,20, 2 at 10,22 and 3 at 12,20, and says light 7
		// then ends up at 12,22.
		const placed = airfield.orient([
			[11, 20],
			[10, 22],
			[12, 20],
		]);
		expect(placed.get(7)).toEqual([12, 22]);
	});

	test("The example anchors land on the given coordinates", async () => {
		const { default: example } = await import("./example.txt");
		const airfield = new Airfield(example);

		const placed = airfield.orient([
			[11, 20],
			[10, 22],
			[12, 20],
		]);
		expect(placed.get(1)).toEqual([11, 20]);
		expect(placed.get(2)).toEqual([10, 22]);
		expect(placed.get(3)).toEqual([12, 20]);
	});

	test("Every wire joins two adjacent lights", async () => {
		const { default: example } = await import("./example.txt");
		const airfield = new Airfield(example);

		const placed = airfield.orient([
			[11, 20],
			[10, 22],
			[12, 20],
		]);
		for (const [id, [r, c]] of placed) {
			for (const nb of airfield.neighboursOf(id)) {
				const other = placed.get(nb);
				expect(other).toBeDefined();
				expect(Math.abs(r - other![0]) + Math.abs(c - other![1])).toEqual(1);
			}
		}
	});

	test("Input", async () => {
		const { default: input } = await import("./input.txt");
		const airfield = new Airfield(input);

		// The puzzle places 1 at 47,30, 2 at 29,59 and 3 at 56,35.
		const placed = airfield.orient([
			[47, 30],
			[29, 59],
			[56, 35],
		]);
		const target = placed.get(2026);
		console.log(`Part 2 answer is ${target![0]! + target![1]}`);
	});
});
