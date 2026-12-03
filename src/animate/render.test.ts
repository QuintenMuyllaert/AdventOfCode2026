//https://adventofcode.com/2026/day/2 (renderer used by the day 2 animation)

import { describe, expect, test } from "bun:test";
import { box, pad, status, visible, play, WIDTH } from "./render.ts";
import { sgr, colorOf, waypointAt, paint } from "./palette.ts";

describe("Renderer", () => {
	test("visible() strips ANSI codes", () => {
		expect(visible(paint(sgr.found, "abc"))).toEqual("abc");
	});

	test("pad() counts visible columns, not bytes", () => {
		const painted = paint(sgr.found, "abc");
		expect(painted.length).toBeGreaterThan(3);
		expect(pad(painted, 5)).toEqual(painted + "  ");
	});

	test("pad() truncates text longer than the width", () => {
		expect(pad("already too long", 5)).toEqual("alrea");
	});

	test("pad() keeps ANSI codes when truncating", () => {
		const painted = paint(sgr.found, "abcdefgh");
		expect(visible(pad(painted, 5))).toEqual("abcde");
		expect(pad(painted, 5).includes(sgr.found)).toBe(true);
	});

	test("Every line of a box is the same visible width", () => {
		const frame = box("Day 2 · robot", ["row one", "row two", "row three"]);
		const widths = frame.map((line) => visible(line).length);
		expect(widths.every((w) => w === WIDTH)).toBe(true);
	});

	test("play() writes no clear-screen code between frames", () => {
		const writes: string[] = [];
		const write = process.stdout.write;
		const tty = process.stdout.isTTY;
		process.stdout.isTTY = true;
		process.stdout.write = ((text: string) => {
			writes.push(text);
			return true;
		}) as typeof process.stdout.write;

		play(
			[
				["frame one", "line two"],
				["frame two", "line two"],
			],
			1000,
			0,
		);

		process.stdout.write = write;
		process.stdout.isTTY = tty;

		const all = writes.join("");
		expect(all.includes("\x1b[2J")).toBe(false);
		expect(all.split("frame one").length - 1).toEqual(1);
		expect(all.split("frame two").length - 1).toEqual(1);
	});

	test("play() moves the cursor home before every frame", () => {
		const writes: string[] = [];
		const write = process.stdout.write;
		const tty = process.stdout.isTTY;
		process.stdout.isTTY = true;
		process.stdout.write = ((text: string) => {
			writes.push(text);
			return true;
		}) as typeof process.stdout.write;

		play(
			[
				["frame one", "line two"],
				["frame two", "line two"],
				["frame three", "line two"],
			],
			1000,
			0,
		);

		process.stdout.write = write;
		process.stdout.isTTY = tty;

		const all = writes.join("");
		expect(all.split("\x1b[H").length - 1).toEqual(3);
	});

	test("A frame shorter than the one before leaves no leftover rows", () => {
		const writes: string[] = [];
		const write = process.stdout.write;
		const tty = process.stdout.isTTY;
		process.stdout.isTTY = true;
		process.stdout.write = ((text: string) => {
			writes.push(text);
			return true;
		}) as typeof process.stdout.write;

		play([["long", "long", "long"], ["short"]], 1000, 0);

		process.stdout.write = write;
		process.stdout.isTTY = tty;

		const all = writes.join("");
		// One clear-to-end-of-line per written line, one clear-to-end-of-screen per frame.
		expect(all.split("\x1b[K").length - 1).toEqual(4);
		expect(all.split("\x1b[J").length - 1).toEqual(2);
	});

	test("play() prints every frame once when stdout is not a TTY", () => {
		const writes: string[] = [];
		const write = process.stdout.write;
		const tty = process.stdout.isTTY;
		process.stdout.isTTY = false;
		process.stdout.write = ((text: string) => {
			writes.push(text);
			return true;
		}) as typeof process.stdout.write;

		play([["a"], ["b"], ["c"]], 1000, 0);

		process.stdout.write = write;
		process.stdout.isTTY = tty;

		const all = writes.join("");
		expect(all.split("a").length - 1).toEqual(1);
		expect(all.split("c").length - 1).toEqual(1);
	});

	test("box() grows to a wider width when asked", () => {
		const frame = box("Day 3 · map", ["row one", "row two"], 145);
		const widths = frame.map((line) => visible(line).length);
		expect(widths.every((w) => w === 145)).toBe(true);
	});

	test("A box wider than WIDTH keeps the borders aligned", () => {
		const frame = box("wide", ["a", "b", "c"], 100);
		expect(visible(frame[0]!).startsWith("┌──")).toBe(true);
		expect(visible(frame[0]!).endsWith("┐")).toBe(true);
		expect(visible(frame[frame.length - 1]!).endsWith("┘")).toBe(true);
	});

	test("A title longer than the box is truncated by pad, not wrapped", () => {
		const frame = box("x".repeat(80), []);
		expect(visible(frame[0]!).length).toEqual(WIDTH);
	});

	test("status() joins parts with a dim separator", () => {
		const line = status([
			[sgr.found, "a"],
			[sgr.best, "b"],
		]);
		expect(visible(line)).toEqual("a · b");
	});

	test("waypointAt() wraps negative indices", () => {
		expect(waypointAt(0)).toEqual("r");
		expect(waypointAt(6)).toEqual("r");
		expect(waypointAt(-1)).toEqual("v");
	});

	test("colorOf() throws for a character outside the ring", () => {
		expect(() => colorOf("x")).toThrow("No color for x");
	});
});
