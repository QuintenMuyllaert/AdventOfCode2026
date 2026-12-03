// Shared renderer. Every day's animation writes the same shape: a title box, the working
// surface, then a status line. Keeping that in one place is what makes the days look alike.

import { sgr, paint } from "./palette.ts";
import { sleep } from "./sleep.ts";

export const WIDTH = 60;

// ANSI codes take up bytes but no columns, so measuring a line means stripping them.
export function visible(text: string): string {
	return text.replace(/\x1b\[[0-9;]*m/g, "");
}

export function pad(text: string, width: number): string {
	const len = visible(text).length;
	if (len > width) return truncate(text, width);
	return text + " ".repeat(width - len);
}

// Truncating a painted string has to keep the ANSI codes, so walk the text and
// count only the characters that take up columns.
export function truncate(text: string, width: number): string {
	let out = "";
	let cols = 0;
	let i = 0;
	while (i < text.length && cols < width) {
		if (text[i] === "\x1b") {
			const end = text.indexOf("m", i);
			if (end === -1) break;
			out += text.slice(i, end + 1);
			i = end + 1;
			continue;
		}
		out += text[i];
		cols++;
		i++;
	}
	return out;
}

// width defaults to WIDTH, so days 1 and 2 keep the 60-column box. Day 3 passes the map
// width so the whole grid fits inside one box.
export function box(title: string, lines: string[], width = WIDTH): string[] {
	const inner = width - 4;
	const out = [paint(sgr.dim, "┌──" + pad(paint(sgr.bold, title), inner) + "┐")];
	for (const line of lines) {
		// "│ " is 2 columns and "│" is 1, so the content gets inner + 1 to land on width.
		out.push(paint(sgr.dim, "│ ") + pad(line, inner + 1) + paint(sgr.dim, "│"));
	}
	out.push(paint(sgr.dim, "└──" + " ".repeat(inner) + "┘"));
	return out;
}

export function status(parts: [string, string][]): string {
	return parts.map(([code, text]) => paint(code, text)).join(paint(sgr.dim, " · "));
}

// Moving the cursor home without clearing the screen. \x1b[2J blanks the screen first,
// which is the flash between frames.
export function home(): void {
	process.stdout.write("\x1b[H");
}

// Clear from the cursor to the end of the line. A frame line that is shorter than the
// one it replaces leaves the tail of the old line on screen.
export function clearLine(): void {
	process.stdout.write("\x1b[K");
}

// Clear from the cursor to the end of the screen. A frame with fewer rows than the one
// before it leaves the old rows below.
export function clearScreen(): void {
	process.stdout.write("\x1b[J");
}

export function isInteractive(): boolean {
	return process.stdout.isTTY === true;
}

// A frame is a list of lines. play() writes them top to bottom, then sleeps.
// holdMs keeps the last frame on screen after the loop, so the answer is readable.
// Frames are not the same height (day 1's answer boxes have one row more than the
// counting boxes), so each frame has to home and clear what the previous one left.
export function play(frames: string[][], fps = 8, holdMs = 0): void {
	if (!isInteractive()) {
		// Piped output cannot animate, so print every frame once.
		for (const frame of frames) process.stdout.write(frame.join("\n") + "\n\n");
		return;
	}

	for (let i = 0; i < frames.length; i++) {
		home();
		for (const line of frames[i]!) {
			process.stdout.write(line + "\x1b[K\n");
		}
		clearScreen();
		sleep(Math.round(1000 / fps));
	}

	if (holdMs > 0) sleep(holdMs);
}
