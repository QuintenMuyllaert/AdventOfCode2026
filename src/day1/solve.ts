//https://adventofcode.com/2026/day/1

export class Inventory {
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

	get distinct(): number {
		return this.counts.size;
	}

	// The animation draws bars from this, so it does not re-implement the sort.
	ranked(ascending: boolean): [number, number][] {
		return this.byCount(ascending);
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
