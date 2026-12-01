//https://adventofcode.com/2026/day/1

import { describe, expect, test } from "bun:test";

class Inventory {
	private counts = new Map<number, number>();

	count(ids: string) {
		for (const line of ids.trim().split("\n")) {
			if (!line) continue;
			const id = parseInt(line);
			this.counts.set(id, (this.counts.get(id) ?? 0) + 1);
		}
	}

	mostCommon(n: number): number[] {
		// Sort by count only: Array#sort is stable, so ties keep their
		// first-appearance order, which is the order the example lists 76, 57, 43 in.
		const entries = [...this.counts.entries()];
		entries.sort((a, b) => b[1] - a[1]);
		return entries.slice(0, n).map(([id]) => id);
	}

	productOfMostCommon(n: number): number {
		return this.mostCommon(n).reduce((acc, id) => acc * id, 1);
	}
}

describe("Part 1", () => {
	test("Example list multiplies to 186276", async () => {
		const { default: example } = await import("./example.txt");
		const inv = new Inventory();
		inv.count(example);

		// 57 appears 6 times, 43 five, 76 four; the product is what part 1 asks for.
		expect(inv.mostCommon(3)).toEqual([57, 43, 76]);
		expect(inv.productOfMostCommon(3)).toEqual(186276);
	});

	test("Ties keep first-appearance order", () => {
		const inv = new Inventory();
		inv.count("10\n10\n20\n20\n30");

		expect(inv.mostCommon(3)).toEqual([10, 20, 30]);
	});

	test("Higher count wins over earlier appearance", () => {
		const inv = new Inventory();
		inv.count("10\n20\n20\n30");

		expect(inv.mostCommon(2)).toEqual([20, 10]);
	});

	test("Fewer than 3 distinct IDs multiplies what exists", () => {
		const inv = new Inventory();
		inv.count("7\n7");

		expect(inv.productOfMostCommon(3)).toEqual(7);
	});

	test("Empty list has no IDs", () => {
		const inv = new Inventory();
		inv.count("");

		expect(inv.mostCommon(3)).toEqual([]);
	});

	test("Input", async () => {
		const { default: input } = await import("./input.txt");
		const inv = new Inventory();
		inv.count(input);

		console.log(`The answer is ${inv.productOfMostCommon(3)}`);
	});
});
