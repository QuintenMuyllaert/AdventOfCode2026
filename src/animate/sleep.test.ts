import { describe, expect, test } from "bun:test";
import { sleep } from "./sleep.ts";

describe("Sleep", () => {
	test("sleep() blocks for at least the requested time", () => {
		const start = Date.now();
		sleep(120);
		expect(Date.now() - start).toBeGreaterThanOrEqual(100);
	});

	test("sleep(0) returns at once", () => {
		const start = Date.now();
		sleep(0);
		expect(Date.now() - start).toBeLessThan(50);
	});

	test("sleep() of a negative number returns at once", () => {
		const start = Date.now();
		sleep(-1000);
		expect(Date.now() - start).toBeLessThan(50);
	});
});
