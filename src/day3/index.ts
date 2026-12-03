//https://adventofcode.com/2026/day/3

import { describe, expect, test } from "bun:test";
import { Forest } from "./solve.ts";

describe("Part 1", () => {
	test("One square in a 5x5 grid", () => {
		expect(new Forest("#...#\n.....\n.....\n.....\n#...#").countSquares()).toEqual(1);
	});

	test("One square with two trees in a column", () => {
		expect(new Forest(".#..#\n.....\n.....\n.#..#\n.....").countSquares()).toEqual(1);
	});

	test("One square from a 2x2 block", () => {
		expect(new Forest(".....\n.....\n.##..\n.##..\n.....").countSquares()).toEqual(1);
	});

	test("One square in a dense 5x5 grid", () => {
		expect(new Forest("#.###\n.##.#\n##.##\n.#.#.\n.##.#").countSquares()).toEqual(1);
	});

	test("Two squares in a 4x4 grid", () => {
		expect(new Forest("#..#\n.##.\n.##.\n#..#").countSquares()).toEqual(2);
	});

	test("Two squares in a 5x5 grid", () => {
		expect(new Forest("#...#\n.....\n..#.#\n.....\n#.#.#").countSquares()).toEqual(2);
	});

	test("Two squares in a 7x7 grid", () => {
		expect(new Forest("#...#..\n.......\n..#...#\n.......\n#...#..\n.......\n..#...#").countSquares()).toEqual(2);
	});

	test("Two squares in a ragged 5x5 grid", () => {
		expect(new Forest(".##..\n.##.#\n.....\n#.##.\n..##.").countSquares()).toEqual(2);
	});

	test("Four small and one large square", () => {
		expect(new Forest("#.#.#\n.....\n#.#.#\n.....\n#.#.#").countSquares()).toEqual(5);
	});

	test("A full 5x5 grid of trees gives 30 squares", () => {
		expect(new Forest("#####\n#####\n#####\n#####\n#####").countSquares()).toEqual(30);
	});

	test("No trees means no squares", () => {
		expect(new Forest(".....\n.....\n.....").countSquares()).toEqual(0);
	});

	test("A single tree means no squares", () => {
		expect(new Forest("#").countSquares()).toEqual(0);
	});

	test("Three corners of a square is not a square", () => {
		expect(new Forest("##\n#.").countSquares()).toEqual(0);
	});

	test("Rows of unequal length use the widest row", () => {
		// Trees sit only in columns 0 and 4, so the sole square has side 4.
		expect(new Forest("#...#\n#...#\n#...#\n#...#\n#...#").countSquares()).toEqual(1);
	});

	test("Input", async () => {
		const { default: input } = await import("./input.txt");
		console.log(`Part 1 answer is ${new Forest(input).countSquares()}`);
	});
});

describe("Part 2", () => {
	test("Grid-aligned square is still counted", () => {
		expect(new Forest("#...#\n.....\n.....\n.....\n#...#").countRotatedSquares()).toEqual(1);
	});

	test("Square rotated by a 1-2 side vector", () => {
		expect(new Forest(".#...\n....#\n.....\n#....\n...#.").countRotatedSquares()).toEqual(1);
	});

	test("Square rotated by a 2-1 side vector", () => {
		expect(new Forest("..#..\n.....\n#...#\n.....\n..#..").countRotatedSquares()).toEqual(1);
	});

	test("Large rotated square in a 7x7 map", () => {
		expect(new Forest("....#..\n.......\n#......\n.......\n......#\n.......\n..#....").countRotatedSquares()).toEqual(1);
	});

	test("Four small, one medium and one large square", () => {
		expect(new Forest("#..#..#\n.......\n.......\n#..#..#\n.......\n.......\n#..#..#").countRotatedSquares()).toEqual(6);
	});

	test("Six squares in a scattered 7x7 map", () => {
		expect(new Forest("..#....\n....#..\n.#....#\n...#...\n#....#.\n..#....\n....#..").countRotatedSquares()).toEqual(6);
	});

	test("Five squares in a dense 5x5 map", () => {
		expect(new Forest("#.###\n.##.#\n##.##\n.#.#.\n.##.#").countRotatedSquares()).toEqual(5);
	});

	test("A full 7x7 grid of trees gives 196 squares", () => {
		expect(new Forest("#######\n#######\n#######\n#######\n#######\n#######\n#######").countRotatedSquares()).toEqual(196);
	});

	test("Rotated count is never below the grid-aligned count", () => {
		const forest = new Forest("#.###\n.##.#\n##.##\n.#.#.\n.##.#");
		expect(forest.countRotatedSquares()).toBeGreaterThanOrEqual(forest.countSquares());
	});

	test("No trees means no squares", () => {
		expect(new Forest(".....\n.....\n.....").countRotatedSquares()).toEqual(0);
	});

	test("A single tree means no squares", () => {
		expect(new Forest("#").countRotatedSquares()).toEqual(0);
	});

	test("Two trees cannot form a square", () => {
		expect(new Forest("#.\n.#").countRotatedSquares()).toEqual(0);
	});

	test("Input", async () => {
		const { default: input } = await import("./input.txt");
		console.log(`Part 2 answer is ${new Forest(input).countRotatedSquares()}`);
	});
});
