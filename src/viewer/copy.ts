import type { ArchetypeId, VaultStats } from "../stats/types";

export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

const BOOKS: [string, number][] = [
	["The Little Prince", 17_000],
	["Animal Farm", 30_000],
	["The Great Gatsby", 47_000],
	["Harry Potter and the Philosopher's Stone", 77_000],
	["The Hobbit", 95_000],
	["Pride and Prejudice", 122_000],
	["Moby-Dick", 206_000],
	["War and Peace", 587_000],
];

/** "That's 3.9 copies of The Great Gatsby." Picks the biggest book you beat. */
export function bookComparison(words: number): string {
	if (words <= 0) return "Every great vault starts with a blank page.";
	const beaten = BOOKS.filter(([, w]) => w <= words).pop();
	if (!beaten) {
		const [title, w] = BOOKS[0];
		return `That's ${Math.max(1, Math.round((words / w) * 100))}% of ${title}.`;
	}
	const [title, w] = beaten;
	const x = words / w;
	return x < 1.15 ? `That's about one ${title}.` : `That's ${x.toFixed(1)} copies of ${title}.`;
}

export function hourLabel(h: number): string {
	if (h === 0) return "Midnight";
	if (h === 12) return "Noon";
	return `${h % 12} ${h < 12 ? "AM" : "PM"}`;
}

export function hourQuip(h: number): string {
	if (h >= 5 && h < 9) return "Up before everyone else, apparently.";
	if (h >= 9 && h < 12) return "Morning brain does the heavy lifting.";
	if (h >= 12 && h < 18) return "Afternoons are for thinking out loud.";
	if (h >= 18 && h < 22) return "The evening shift. Dinner, then notes.";
	return "Your notes are mostly written by moonlight.";
}

export function streakQuip(days: number): string {
	if (days >= 100) return "That's not a habit, that's a lifestyle.";
	if (days >= 30) return "Then something happened. We don't ask.";
	if (days >= 7) return "A whole week and then some. Respect.";
	return "Short, but it counts.";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function shortDate(key: string): string {
	const [, m, d] = key.split("-").map(Number);
	return `${MONTHS[m - 1]} ${d}`;
}

export interface Archetype {
	name: string;
	glyph: string;
	color: string;
	ink: string;
	tagline: string;
}

export const ARCHETYPES: Record<ArchetypeId, Archetype> = {
	"midnight-thinker": { name: "The Midnight Thinker", glyph: "🌙", color: "#3B3FD8", ink: "#FFFFFF", tagline: "Your best ideas show up after dark." },
	archivist: { name: "The Archivist", glyph: "🗄️", color: "#B8864B", ink: "#2B1A08", tagline: "Write it down once, write it down right." },
	gardener: { name: "The Gardener", glyph: "🌱", color: "#2E9E5B", ink: "#FFFFFF", tagline: "You keep coming back to water old ideas." },
	"link-weaver": { name: "The Link Weaver", glyph: "🕸️", color: "#7A3CF0", ink: "#FFFFFF", tagline: "Everything connects to everything." },
	"daily-diarist": { name: "The Daily Diarist", glyph: "📔", color: "#E85D3A", ink: "#FFFFFF", tagline: "The page is open every single day." },
	sprinter: { name: "The Sprinter", glyph: "⚡", color: "#F2B705", ink: "#2A2000", tagline: "Nothing for weeks, then a storm." },
	monk: { name: "The Monk", glyph: "🕯️", color: "#56677A", ink: "#FFFFFF", tagline: "A little, nearly every day." },
	collector: { name: "The Collector", glyph: "📎", color: "#D9468F", ink: "#FFFFFF", tagline: "If it's interesting, it's saved." },
	architect: { name: "The Architect", glyph: "📐", color: "#1F7AE0", ink: "#FFFFFF", tagline: "A place for everything." },
	explorer: { name: "The Explorer", glyph: "🧭", color: "#0FA39A", ink: "#04201E", tagline: "Curious about absolutely everything." },
	"chaos-goblin": { name: "The Chaos Goblin", glyph: "👹", color: "#7DBA1F", ink: "#142000", tagline: "Untitled, unlinked, unbothered." },
	scholar: { name: "The Scholar", glyph: "🎓", color: "#A33A3A", ink: "#FFFFFF", tagline: "Long notes, headings, more notes." },
};

/** Suggested post text for sharing. Only headline numbers, never titles. */
export function sharePost(stats: VaultStats): string {
	const a = ARCHETYPES[stats.personality.primary.id];
	const lines = [`My ${stats.year} in Obsidian 📓`, ""];
	if (stats.totals.wordsThisYear > 0) lines.push(`✍️ ${fmt(stats.totals.wordsThisYear)} words`);
	if (stats.totals.notesBorn > 0) lines.push(`🌱 ${fmt(stats.totals.notesBorn)} new notes`);
	if (stats.streak.longest >= 2) lines.push(`🔥 ${stats.streak.longest}-day streak`);
	lines.push(`${a.glyph} ${a.name}`, "", "#VaultWrapped");
	return lines.join("\n");
}
