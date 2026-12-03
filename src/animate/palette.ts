// Terminal palette. Every token here is a decision; rules reference tokens, never raw codes.
// The subject of this repo is a robot following six colored waypoints and grids of trees,
// so the palette is built from those: six waypoint colors, plus one accent for the thing
// the eye should follow, plus three state colors for found / best / worst.

export const sgr = {
	reset: "\x1b[0m",
	bold: "\x1b[1m",
	dim: "\x1b[38;5;240m",
	ink: "\x1b[38;5;252m",
	// One accent, used only for the current position. It is the brightest token in the set.
	accent: "\x1b[1;38;5;213m",
	// State colors are separate from the accent: a found square is green, a best pick is
	// yellow, a rejected pick is red. The accent cannot double as "this failed".
	found: "\x1b[38;5;42m",
	best: "\x1b[38;5;220m",
	rejected: "\x1b[38;5;196m",
};

// The six waypoint colors, one code each. Chosen so neighbours in the ring are
// distinguishable: orange (208) and yellow (220) are far enough apart in hue that
// "o" and "y" next to each other do not read as the same color.
export const waypoint: Record<string, string> = {
	r: "\x1b[38;5;196m",
	o: "\x1b[38;5;208m",
	y: "\x1b[38;5;220m",
	g: "\x1b[38;5;42m",
	b: "\x1b[38;5;33m",
	v: "\x1b[38;5;177m",
};

export const tree = "\x1b[38;5;42m";
export const ground = "\x1b[38;5;236m";

// Day 3 rendering. The glyph for a tree is always #, so the colour is the only thing
// carrying the state: gold for a corner of the square being shown, red for its sides,
// gray for a square shown earlier, lime for a tree that has been part of any square.
export const gold = "\x1b[1;38;5;220m";
export const red = "\x1b[38;5;196m";
export const lime = "\x1b[38;5;190m";
// 240 is sgr.dim, used for the box borders, so gray for past outlines has to be a
// different code or the borders read as visited squares.
export const gray = "\x1b[38;5;250m";

// Indexing a string gives string | undefined under noUncheckedIndexedAccess, so
// every lookup goes through this instead of a non-null assertion.
export function colorOf(char: string): string {
	const code = waypoint[char];
	if (code === undefined) throw `No color for ${char}`;
	return code;
}

export const WAYPOINTS = "roygbv";

export function waypointAt(idx: number): string {
	const ch = WAYPOINTS[((idx % 6) + 6) % 6];
	if (ch === undefined) throw `No waypoint at index ${idx}`;
	return ch;
}

export function paint(code: string, text: string): string {
	return code + text + sgr.reset;
}
