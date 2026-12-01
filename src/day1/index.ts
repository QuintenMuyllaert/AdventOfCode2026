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

	// Sort by count only: Array#sort is stable, so ties keep their first-appearance order.
	private byCount(ascending: boolean): [number, number][] {
		const entries = [...this.counts.entries()];
		entries.sort((a, b) => (ascending ? a[1] - b[1] : b[1] - a[1]));
		return entries;
	}

	leastCommon(n: number): number[] {
		return this.byCount(true)
			.slice(0, n)
			.map(([id]) => id);
	}

	mostCommon(n: number): number[] {
		return this.byCount(false)
			.slice(0, n)
			.map(([id]) => id);
	}

	productOfLeastCommon(n: number): number {
		return this.leastCommon(n).reduce((acc, id) => acc * id, 1);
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

		console.log(`Part 1 answer is ${inv.productOfMostCommon(3)}`);
	});
});

describe("Part 2", () => {
	test("Example list multiplies to 193050", async () => {
		const { default: example } = await import("./example.txt");
		const inv = new Inventory();
		inv.count(example);

		// 55 appears once, 45 twice, 78 three times.
		expect(inv.leastCommon(3)).toEqual([55, 45, 78]);
		expect(inv.productOfLeastCommon(3)).toEqual(193050);
	});

	test("Least common ties keep first-appearance order", () => {
		const inv = new Inventory();
		inv.count("10\n10\n20\n20\n30");

		expect(inv.leastCommon(3)).toEqual([30, 10, 20]);
	});

	test("Lower count wins over earlier appearance", () => {
		const inv = new Inventory();
		inv.count("10\n20\n20\n30");

		// 20 appears before 30 but has a higher count, so 30 takes its place.
		expect(inv.leastCommon(2)).toEqual([10, 30]);
	});

	test("Least and most common agree when every ID appears once", () => {
		const inv = new Inventory();
		inv.count("2\n3\n5");

		expect(inv.leastCommon(3)).toEqual([2, 3, 5]);
		expect(inv.mostCommon(3)).toEqual([2, 3, 5]);
	});

	test("Empty list has no IDs", () => {
		const inv = new Inventory();
		inv.count("");

		expect(inv.leastCommon(3)).toEqual([]);
	});

	test("Input", async () => {
		const { default: input } = await import("./input.txt");
		const inv = new Inventory();
		inv.count(input);

		console.log(`Part 2 answer is ${inv.productOfLeastCommon(3)}`);
	});
});
