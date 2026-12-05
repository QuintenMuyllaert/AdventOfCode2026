//https://adventofcode.com/2026/day/4

export class Barcodes {
	private lines: string[];

	constructor(list: string) {
		this.lines = list
			.trim()
			.split("\n")
			.filter((line) => line.length > 0);
	}

	get count(): number {
		return this.lines.length;
	}

	// The animation sizes its box from the longest barcode, so it reads the lengths
	// through this instead of reaching into the private list.
	lengths(): number[] {
		return this.lines.map((line) => line.length);
	}

	// The animation walks one barcode at a time, so it reads them through this.
	barcodeAt(index: number): string {
		const line = this.lines[index];
		if (line === undefined) throw `No barcode at index ${index}`;
		return line;
	}

	// A barcode of length n printed from a k-instruction program is the program
	// repeated and cut at n, so position i of the output is program[i mod k]. Two
	// positions can share one instruction only when i and j are congruent mod k.
	//
	// So the answer is the smallest k where every pair of known colors at positions
	// i ≡ j (mod k) agrees. k = n always works, because then no two positions share
	// an instruction, so the loop always terminates.
	minInstructions(barcode: string): number {
		const n = barcode.length;
		for (let k = 1; k <= n; k++) {
			if (this.agrees(barcode, k)) return k;
		}
		return n;
	}

	// Every known color in a class {i, i+k, i+2k, ...} must be the same color, or
	// that class needs two different instructions.
	private agrees(barcode: string, k: number): boolean {
		const n = barcode.length;
		for (let i = 0; i < n; i++) {
			const want = barcode[i];
			if (want === undefined || want === "?") continue;
			for (let j = i + k; j < n; j += k) {
				const other = barcode[j];
				if (other !== undefined && other !== "?" && other !== want) return false;
			}
		}
		return true;
	}

	// The shortest program that reproduces the barcode, for the animation to show.
	// Each class of positions congruent mod k gets one instruction: the known color
	// if the class has one, otherwise the first color that is not yet ruled out.
	program(barcode: string): string {
		const k = this.minInstructions(barcode);
		const n = barcode.length;
		const out: string[] = [];
		for (let i = 0; i < k; i++) {
			let color = "";
			for (let j = i; j < n; j += k) {
				const c = barcode[j];
				if (c === undefined || c === "?") continue;
				color = c;
				break;
			}
			out.push(color === "" ? "r" : color);
		}
		return out.join("");
	}

	// The program repeated and cut at n, which is what the printer actually prints.
	printed(barcode: string): string {
		const program = this.program(barcode);
		const n = barcode.length;
		let out = "";
		while (out.length < n) out += program;
		return out.slice(0, n);
	}

	// The document is one barcode with stray newlines in it. Removing them leaves the
	// barcode part 2 asks about.
	joined(): string {
		return this.lines.join("");
	}

	total(): number {
		return this.lines.reduce((sum, line) => sum + this.minInstructions(line), 0);
	}
}
