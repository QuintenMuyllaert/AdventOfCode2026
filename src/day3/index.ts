//https://adventofcode.com/2026/day/3

import { describe, expect, test } from "bun:test";

class Forest {
	private trees = new Set<string>();
	private coords: [number, number][] = [];
	private rows: string[];

	constructor(map: string) {
		this.rows = map.trim().split("\n");
		for (let r = 0; r < this.rows.length; r++) {
			const row = this.rows[r] ?? "";
			for (let c = 0; c < row.length; c++) {
				if (row[c] === "#") {
					this.trees.add(`${r},${c}`);
					this.coords.push([r, c]);
				}
			}
		}
	}

	private hasTree(r: number, c: number): boolean {
		return this.trees.has(`${r},${c}`);
	}

	countSquares(): number {
		const width = Math.max(...this.rows.map((row) => row.length));
		let total = 0;

		for (const [top, left] of this.coords) {
			// A square is fixed by its top-left corner and its side length, so
			// check the other three corners. A missing diagonal at a small side
			// length does not rule out a larger one, so every length is tried.
			for (let side = 1; top + side < this.rows.length && left + side < width; side++) {
				const bottom = top + side;
				const right = left + side;
				if (this.hasTree(top, right) && this.hasTree(bottom, left) && this.hasTree(bottom, right)) {
					total++;
				}
			}
		}

		return total;
	}
}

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
