//https://adventofcode.com/2026/day/2

import { describe, expect, test } from "bun:test";

const WAYPOINTS = "roygbv";

class Robot {
	private pos = 0;
	private total = 0;

	constructor() {}

	travel(program: string) {
		for (const color of program.trim()) {
			const target = WAYPOINTS.indexOf(color);
			if (target === -1) throw `Unknown color ${color}`;

			// The pattern repeats every 6 waypoints, so the gap is the
			// circular distance forward. A gap of 0 means the next waypoint
			// of this color is a full cycle ahead, not the current one.
			const dist = (target - this.pos + WAYPOINTS.length) % WAYPOINTS.length;
			this.total += dist === 0 ? WAYPOINTS.length : dist;
			this.pos = (this.pos + dist) % WAYPOINTS.length;
		}
		return this.total;
	}
}

describe("Part 1", () => {
	test("Example program obbvb travels 16", () => {
		expect(new Robot().travel("obbvb")).toEqual(16);
	});

	test("Full cycle roygbv travels 11", () => {
		expect(new Robot().travel("roygbv")).toEqual(11);
	});

	test("Backwards program vbgyor travels 30", () => {
		expect(new Robot().travel("vbgyor")).toEqual(30);
	});

	test("Repeated color vvvvvv travels 35", () => {
		expect(new Robot().travel("vvvvvv")).toEqual(35);
	});

	test("Single instruction r goes a full cycle", () => {
		expect(new Robot().travel("r")).toEqual(6);
	});

	test("Empty program travels nowhere", () => {
		expect(new Robot().travel("")).toEqual(0);
	});

	test("Unknown color throws", () => {
		expect(() => new Robot().travel("x")).toThrow("Unknown color x");
	});

	test("Input", async () => {
		const { default: input } = await import("./input.txt");
		console.log(`Part 1 answer is ${new Robot().travel(input)}`);
	});
});
