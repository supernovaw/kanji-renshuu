import { resolve } from "$app/paths";

export type Stroke = { length: number, endpoints: [number, number, number, number], path: string };
export type KanjiInfo = { grade: `grade ${1 | 2 | 3 | 4 | 5 | 6}` | "junior high", onyomi: string[], kunyomi: [], meaning: [], strokes: Stroke[] };

const ROOT = resolve("/");

async function downloadDataset(): Promise<Record<string, KanjiInfo>> {
	if (typeof window === "undefined") return {};

	const [kanjivg, kanjidic] = await Promise.all([
		fetch(ROOT + "kanjivg/jouyou.json").then(r => r.json() as any as Record<string, Stroke[]>),
		fetch(ROOT + "kanjidic/jouyou.json").then(r => r.json() as any as Record<string, KanjiInfo>),
	]);

	// merge all strokes from KanjiVG into the KANJIDIC object to make a unified kanji dictionary
	return Object.keys(kanjivg).reduce((result, kanji) => {
		result[kanji].strokes = kanjivg[kanji];
		return result;
	}, kanjidic);
}

export default downloadDataset();
