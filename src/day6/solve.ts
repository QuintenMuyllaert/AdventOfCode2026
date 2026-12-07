//https://adventofcode.com/2026/day/6

export class Airfield {
	private edges = new Map<number, Set<number>>();
	private size: number;

	constructor(manual: string) {
		for (const line of manual.trim().split("\n")) {
			if (line.length === 0) continue;
			const [id, rest] = line.split("-");
			if (id === undefined) throw `Bad line ${line}`;
			const from = parseInt(id);
			if (!this.edges.has(from)) this.edges.set(from, new Set());
			for (const other of (rest ?? "").split(",")) {
				if (other.length === 0) continue;
				const to = parseInt(other);
				this.edges.get(from)!.add(to);
				if (!this.edges.has(to)) this.edges.set(to, new Set());
				this.edges.get(to)!.add(from);
			}
		}
		const side = Math.sqrt(this.edges.size);
		if (!Number.isInteger(side)) throw `${this.edges.size} lights is not a square`;
		this.size = side;
	}

	get count(): number {
		return this.edges.size;
	}

	get side(): number {
		return this.size;
	}

	// The animation draws the grid, so it reads the lights through this.
	ids(): number[] {
		return [...this.edges.keys()];
	}

	neighboursOf(id: number): number[] {
		const set = this.edges.get(id);
		if (set === undefined) throw `No light ${id}`;
		return [...set];
	}

	// A corner of the grid has exactly two wires; an edge light has three and an
	// interior light has four.
	corners(): number[] {
		return this.ids().filter((id) => this.neighboursOf(id).length === 2);
	}

	private distancesFrom(start: number): Map<number, number> {
		const dist = new Map<number, number>([[start, 0]]);
		const queue = [start];
		for (let head = 0; head < queue.length; head++) {
			const value = queue[head];
			if (value === undefined) continue;
			for (const next of this.neighboursOf(value)) {
				if (dist.has(next)) continue;
				dist.set(next, dist.get(value)! + 1);
				queue.push(next);
			}
		}
		return dist;
	}

	// In an n by n grid the centre sits at (h, h) with h = (n - 1) / 2, so its
	// distance to each of the four corners is h + h = n - 1. That is the only node
	// with that property, so the centre is found without placing the grid at all.
	centre(): number {
		const corners = this.corners();
		if (corners.length !== 4) throw `${corners.length} corners, expected 4`;
		const distances = corners.map((corner) => this.distancesFrom(corner));
		const target = this.size - 1;
		for (const id of this.ids()) {
			if (corners.every((_, i) => distances[i]!.get(id) === target)) return id;
		}
		throw "No centre found";
	}

	// Walk one edge of the perimeter: from a corner, go to the opposite corner.
	// At each step the next light is the unvisited neighbour that is not interior,
	// so the walk stays on the perimeter instead of turning into the middle.
	private walkEdge(start: number, first: number): number[] {
		const path = [start, first];
		const used = new Set([start, first]);
		let cur = first;
		while (true) {
			const nbrs = this.neighboursOf(cur).filter((x) => !used.has(x));
			if (nbrs.length === 0) break;
			if (this.neighboursOf(cur).length === 2 && cur !== start) break;
			const perimeter = nbrs.filter((x) => this.neighboursOf(x).length < 4);
			cur = perimeter.length > 0 ? perimeter[0]! : nbrs[0]!;
			path.push(cur);
			used.add(cur);
		}
		return path;
	}

	// Place the grid up to orientation: walk one perimeter edge along row 0, then
	// fill the interior by BFS, putting each unvisited light in the one empty cell
	// next to a placed light. The result is one of the 8 orientations of the grid.
	place(): Map<number, [number, number]> {
		const pos = new Map<number, [number, number]>();
		const corners = this.corners();
		const start = corners[0]!;
		for (const first of this.neighboursOf(start)) {
			pos.clear();
			const edge = this.walkEdge(start, first);
			if (edge.length !== this.size) continue;
			for (let c = 0; c < this.size; c++) pos.set(edge[c]!, [0, c]);

			let changed = true;
			while (changed && pos.size < this.size * this.size) {
				changed = false;
				for (const [id, [r, c]] of [...pos]) {
					for (const nb of this.neighboursOf(id)) {
						if (pos.has(nb)) continue;
						const candidates: [number, number][] = [
							[r - 1, c],
							[r + 1, c],
							[r, c - 1],
							[r, c + 1],
						];
						const empty = candidates.filter(([rr, cc]) => {
							if (rr < 0 || rr >= this.size || cc < 0 || cc >= this.size) return false;
							for (const [, [pr, pc]] of pos) if (pr === rr && pc === cc) return false;
							return true;
						});
						if (empty.length === 1) {
							pos.set(nb, empty[0]!);
							changed = true;
						}
					}
				}
			}
			if (pos.size === this.size * this.size && this.isGrid(pos)) return pos;
		}
		throw "Could not place the grid";
	}

	// Every wire must join two lights that are orthogonally adjacent.
	private isGrid(pos: Map<number, [number, number]>): boolean {
		for (const [id] of pos) {
			const [r, c] = pos.get(id)!;
			for (const nb of this.neighboursOf(id)) {
				const other = pos.get(nb);
				if (other === undefined) return false;
				if (Math.abs(r - other[0]) + Math.abs(c - other[1]) !== 1) return false;
			}
		}
		return true;
	}

	// The 8 orientations of a point in an n by n grid: 4 rotations of the identity
	// and of the horizontal flip.
	private orientations(): ((p: [number, number]) => [number, number])[] {
		const out: ((p: [number, number]) => [number, number])[] = [];
		for (let rot = 0; rot < 4; rot++) {
			for (const flip of [false, true]) {
				out.push(([r, c]) => {
					let rr = r;
					let cc = c;
					if (flip) cc = this.size - 1 - cc;
					for (let i = 0; i < rot; i++) {
						const t = rr;
						rr = cc;
						cc = this.size - 1 - t;
					}
					return [rr, cc];
				});
			}
		}
		return out;
	}

	// Put the grid in the orientation that lands lights 1, 2 and 3 on the given
	// coordinates, then return the coordinate of every light.
	orient(targets: [number, number][]): Map<number, [number, number]> {
		const placed = this.place();
		const anchors = [1, 2, 3].map((id) => {
			const pos = placed.get(id);
			if (pos === undefined) throw `No light ${id}`;
			return pos;
		});

		for (const orient of this.orientations()) {
			const rotated = anchors.map(orient);
			const dr = targets[0]![0] - rotated[0]![0];
			const dc = targets[0]![1] - rotated[0]![1];
			const matches = rotated.every((p, i) => p[0] + dr === targets[i]![0] && p[1] + dc === targets[i]![1]);
			if (!matches) continue;

			const result = new Map<number, [number, number]>();
			for (const [id, [r, c]] of placed) {
				const [rr, cc] = orient([r, c]);
				result.set(id, [rr + dr, cc + dc]);
			}
			return result;
		}
		throw "No orientation matches the given coordinates";
	}
}
