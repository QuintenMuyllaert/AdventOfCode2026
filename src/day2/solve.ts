//https://adventofcode.com/2026/day/2

export const WAYPOINTS = "roygbv";

export class Robot {
	protected pos = 0;
	protected total = 0;

	constructor() {}

	// pos and total stay protected; the animation reads them through these.
	get position(): number {
		return this.pos;
	}

	get distance(): number {
		return this.total;
	}

	// The pattern repeats every 6 waypoints, so the gap is the circular
	// distance forward. A gap of 0 means the next waypoint of this color is
	// a full cycle ahead, not the current one.
	distanceTo(color: string): number {
		const target = WAYPOINTS.indexOf(color);
		if (target === -1) throw `Unknown color ${color}`;

		const dist = (target - this.pos + WAYPOINTS.length) % WAYPOINTS.length;
		return dist === 0 ? WAYPOINTS.length : dist;
	}

	move(color: string) {
		const dist = this.distanceTo(color);
		this.total += dist;
		this.pos = (this.pos + dist) % WAYPOINTS.length;
	}

	travel(program: string) {
		for (const color of program.trim()) {
			this.move(color);
		}
		return this.total;
	}
}

export class RearrangedRobot extends Robot {
	private counts = new Array(6).fill(0);

	private colorAt(idx: number): string {
		const color = WAYPOINTS[idx];
		if (color === undefined) throw `No color at index ${idx}`;
		return color;
	}

	override travel(program: string) {
		for (const color of program.trim()) {
			const idx = WAYPOINTS.indexOf(color);
			if (idx === -1) throw `Unknown color ${color}`;
			this.counts[idx]++;
		}

		// From any position the six colors give distances 1..6 in some order,
		// so the furthest option is always unique: no tie-breaking needed.
		for (let i = 0; i < program.trim().length; i++) {
			let best = -1;
			let bestDist = -1;
			for (let idx = 0; idx < 6; idx++) {
				if (this.counts[idx] === 0) continue;
				const dist = this.distanceTo(this.colorAt(idx));
				if (dist > bestDist) {
					bestDist = dist;
					best = idx;
				}
			}
			this.counts[best] = (this.counts[best] ?? 0) - 1;
			this.move(this.colorAt(best));
		}
		return this.total;
	}
}
