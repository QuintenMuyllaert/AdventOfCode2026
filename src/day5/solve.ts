//https://adventofcode.com/2026/day/5

export type Button =
	| { kind: "append"; a: number }
	| { kind: "mul"; a: number }
	| { kind: "div"; a: number }
	| { kind: "replace"; a: number; b: number }
	| { kind: "oct" }
	| { kind: "bksp" };

export class Microwave {
	private buttons: Button[];

	constructor(list: string) {
		this.buttons = list
			.trim()
			.split(/\s+/)
			.filter((token) => token.length > 0)
			.map((token) => parseButton(token));
	}

	get count(): number {
		return this.buttons.length;
	}

	// The animation walks the buttons, so it reads them through this.
	buttonAt(index: number): Button {
		const button = this.buttons[index];
		if (button === undefined) throw `No button at index ${index}`;
		return button;
	}

	press(value: number, button: Button): number {
		switch (button.kind) {
			case "append":
				// A screen showing 0 is replaced, not extended: 0 then [3] is 3, not 03.
				return value === 0 ? button.a : value * 10 + button.a;
			case "mul":
				return value * button.a;
			case "div":
				return Math.floor(value / button.a);
			case "replace": {
				const replaced = String(value).split(String(button.a)).join(String(button.b));
				// Replacing every digit can empty the screen, which is 0.
				return replaced === "" ? 0 : parseInt(replaced);
			}
			case "oct":
				return parseInt(value.toString(8));
			case "bksp":
				// A single digit becomes 0, and 0 stays 0.
				return value < 10 ? 0 : Math.floor(value / 10);
		}
	}

	// Every number reachable in at most presses button presses, starting from 0.
	// The screen is a number, so the same value reached by two routes is one number.
	reachable(presses: number): number[] {
		const seen = new Set<number>([0]);
		let frontier = [0];
		for (let depth = 0; depth < presses; depth++) {
			const next: number[] = [];
			for (const value of frontier) {
				for (const button of this.buttons) {
					const result = this.press(value, button);
					if (seen.has(result)) continue;
					seen.add(result);
					next.push(result);
				}
			}
			frontier = next;
		}
		return [...seen].sort((a, b) => a - b);
	}

	sum(presses: number): number {
		return this.reachable(presses).reduce((total, value) => total + value, 0);
	}

	// The screen holds at most four digits. A press that would push the value past
	// four digits does nothing, so the search stays finite: every value is at most
	// 9999, and there are only finitely many of those.
	static readonly MAX = 9999;

	// Every number reachable in any number of presses. The queue is a plain array
	// walked with an index, so this is a breadth-first search without a deque.
	reachableAll(): number[] {
		const seen = new Set<number>([0]);
		const queue: number[] = [0];
		for (let head = 0; head < queue.length; head++) {
			const value = queue[head];
			if (value === undefined) continue;
			for (const button of this.buttons) {
				const result = this.press(value, button);
				if (result > Microwave.MAX) continue;
				if (seen.has(result)) continue;
				seen.add(result);
				queue.push(result);
			}
		}
		return [...seen].sort((a, b) => a - b);
	}

	sumAll(): number {
		return this.reachableAll().reduce((total, value) => total + value, 0);
	}
}

// The tokens are [A], [*A], [/A], [A->B], [oct] and [bksp].
function parseButton(token: string): Button {
	const inner = token.slice(1, -1);
	if (inner === "oct") return { kind: "oct" };
	if (inner === "bksp") return { kind: "bksp" };
	if (inner.startsWith("*")) return { kind: "mul", a: parseInt(inner.slice(1)) };
	if (inner.startsWith("/")) return { kind: "div", a: parseInt(inner.slice(1)) };
	if (inner.includes("->")) {
		const [from, to] = inner.split("->");
		if (from === undefined || to === undefined) throw `Bad replace ${token}`;
		return { kind: "replace", a: parseInt(from), b: parseInt(to) };
	}
	return { kind: "append", a: parseInt(inner) };
}
