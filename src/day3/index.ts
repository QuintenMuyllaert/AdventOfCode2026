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

	countRotatedSquares(): number {
		let hits = 0;

		// Every square has four corners, and each corner can be the start of
		// the side vector, so each square is found 4 times: divide by 4 at the
		// end. Rotating a side vector (dr,dc) by 90 degrees gives (-dc,dr).
		for (const [r1, c1] of this.coords) {
			for (const [r2, c2] of this.coords) {
				if (r1 === r2 && c1 === c2) continue;
				const dr = r2 - r1;
				const dc = c2 - c1;
				const r3 = r2 - dc;
				const c3 = c2 + dr;
				const r4 = r1 - dc;
				const c4 = c1 + dr;
				if (this.hasTree(r3, c3) && this.hasTree(r4, c4)) hits++;
			}
		}

		return hits / 4;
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
