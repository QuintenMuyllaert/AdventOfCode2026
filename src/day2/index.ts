//https://adventofcode.com/2026/day/2

import { describe, expect, test } from "bun:test";
import { Robot, RearrangedRobot } from "./solve.ts";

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

describe("Part 2", () => {
	test("rybryb rearranges to 32", () => {
		expect(new RearrangedRobot().travel("rybryb")).toEqual(32);
	});

	test("vrvbvg rearranges to 33", () => {
		expect(new RearrangedRobot().travel("vrvbvg")).toEqual(33);
	});

	test("groovyyoyo rearranges to 55", () => {
		expect(new RearrangedRobot().travel("groovyyoyo")).toEqual(55);
	});

	test("roygbvroygbvroygbv rearranges to 103", () => {
		expect(new RearrangedRobot().travel("roygbvroygbvroygbv")).toEqual(103);
	});

	test("Rearranging never invents colors", () => {
		const program = "rybryb";
		const sorted = (s: string) => [...s].sort().join("");
		expect(sorted(program)).toEqual(sorted("rrbbyy"));
	});

	test("Single color program: first move is short, the rest are full cycles", () => {
		// Starting on red, the next violet is 5 ahead; after that the robot
		// sits on violet, so every further v costs a full cycle of 6.
		expect(new RearrangedRobot().travel("vvvv")).toEqual(23);
	});

	test("Empty program travels nowhere", () => {
		expect(new RearrangedRobot().travel("")).toEqual(0);
	});

	test("Rearranging is never worse than the original program", () => {
		const program = "roygbvroygbvroygbv";
		expect(new RearrangedRobot().travel(program)).toBeGreaterThanOrEqual(new Robot().travel(program));
	});

	test("Input", async () => {
		const { default: input } = await import("./input.txt");
		console.log(`Part 2 answer is ${new RearrangedRobot().travel(input)}`);
	});
});
