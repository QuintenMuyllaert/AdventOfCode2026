import { describe, expect, test } from "bun:test";
import { size, warning, ensureSize, MIN_WIDTH, MIN_HEIGHT } from "./terminal.ts";

describe("Terminal size", () => {
	test("size() reads COLUMNS and LINES when stdout is not a TTY", () => {
		process.env.COLUMNS = "100";
		process.env.LINES = "30";
		expect(size()).toEqual({ width: 100, height: 30 });
	});

	test("size() returns undefined when nothing reports a size", () => {
		delete process.env.COLUMNS;
		delete process.env.LINES;
		process.stdout.columns = 0;
		process.stdout.rows = 0;
		expect(size()).toBeUndefined();
	});

	test("warning() names the current and the needed size", () => {
		expect(warning({ width: 60, height: 20 }, { width: 40, height: 10 })).toEqual("current terminal is 40x10 needs to be at least 60x20");
	});

	test("warning() says unknown when the size cannot be read", () => {
		expect(warning({ width: 60, height: 20 })).toEqual("current terminal is unknown needs to be at least 60x20");
	});

	test("ensureSize() returns at once when the terminal is big enough", () => {
		ensureSize({ width: MIN_WIDTH, height: MIN_HEIGHT }, 1, () => ({ width: 100, height: 30 }));
	});

	test("ensureSize() warns once, then stops when the terminal grows", () => {
		const warnings: string[] = [];
		let polls = 0;
		const write = process.stdout.write;
		process.stdout.write = ((text: string) => {
			warnings.push(text.trim());
			return true;
		}) as typeof process.stdout.write;

		ensureSize({ width: 60, height: 20 }, 1, () => {
			polls++;
			return polls === 1 ? { width: 40, height: 10 } : { width: 60, height: 20 };
		});
		process.stdout.write = write;

		expect(warnings.length).toEqual(1);
		expect(warnings[0]).toEqual("current terminal is 40x10 needs to be at least 60x20");
	});

	test("ensureSize() keeps warning while the terminal stays too small", () => {
		const warnings: string[] = [];
		let calls = 0;
		const write = process.stdout.write;
		process.stdout.write = ((text: string) => {
			warnings.push(text.trim());
			return true;
		}) as typeof process.stdout.write;

		ensureSize({ width: 60, height: 20 }, 1, () => {
			calls++;
			if (calls === 3) return { width: 80, height: 25 };
			return { width: 40, height: 10 };
		});
		process.stdout.write = write;

		expect(warnings.length).toEqual(2);
	});

	test("MIN_WIDTH matches the renderer's box width", async () => {
		const { WIDTH } = await import("./render.ts");
		expect(MIN_WIDTH).toEqual(WIDTH);
	});
});
