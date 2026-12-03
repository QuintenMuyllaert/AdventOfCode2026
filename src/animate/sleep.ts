// Blocking sleep that works in both runtimes. Bun.sleepSync does not exist in node, and
// Atomics.wait on a SharedArrayBuffer does exist in both. It is the only way to pause
// between frames without a promise, which the frame loop needs.

const shared = new SharedArrayBuffer(4);
const slot = new Int32Array(shared);

export function sleep(ms: number): void {
	if (ms <= 0) return;
	Atomics.wait(slot, 0, 0, ms);
}
