//https://adventofcode.com/2026/day/3

export class Forest {
	private trees = new Set<string>();
	private coords: [number, number][] = [];
	private rows: string[];

	constructor(map: string) {
		this.rows = map.trim().split("\n");
		for (let r = 0; r < this.rows.length; r++) {
			const row = this.rows[r] ?? "";
			for (let c = 0; c < row.length; c++) {
				if (row[c] === "#") {
					this.trees.add(`${r},${c}`);
					this.coords.push([r, c]);
				}
			}
		}
	}

	private hasTree(r: number, c: number): boolean {
		return this.trees.has(`${r},${c}`);
	}

	get grid(): string[] {
		return this.rows;
	}

	get height(): number {
		return this.rows.length;
	}

	get width(): number {
		return Math.max(...this.rows.map((row) => row.length));
	}

	// One enumeration for both parts. A square is a set of 4 corners; the key is
	// the corners sorted, so the same square found from a different corner is
	// counted once. Grid-aligned squares are the rotated ones with a side vector
	// of (0, side), so part 1 is this with the axis-aligned vectors only.
	findSquares(allowRotated: boolean): [number, number][][] {
		const found = new Map<string, [number, number][]>();
		const height = this.rows.length;
		const width = this.width;

		for (const [r1, c1] of this.coords) {
			for (const [r2, c2] of this.coords) {
				if (r1 === r2 && c1 === c2) continue;
				const dr = r2 - r1;
				const dc = c2 - c1;
				if (!allowRotated && dr !== 0 && dc !== 0) continue;

				const r3 = r2 - dc;
				const c3 = c2 + dr;
				const r4 = r1 - dc;
				const c4 = c1 + dr;
				if (r3 < 0 || r3 >= height || c3 < 0 || c3 >= width) continue;
				if (r4 < 0 || r4 >= height || c4 < 0 || c4 >= width) continue;
				if (!this.hasTree(r3, c3) || !this.hasTree(r4, c4)) continue;

				const corners: [number, number][] = [
					[r1, c1],
					[r2, c2],
					[r3, c3],
					[r4, c4],
				];
				const key = corners
					.map(([r, c]) => `${r},${c}`)
					.sort()
					.join("|");
				found.set(key, corners);
			}
		}

		return [...found.values()];
	}

	countSquares(): number {
		return this.findSquares(false).length;
	}

	countRotatedSquares(): number {
		return this.findSquares(true).length;
	}
}
