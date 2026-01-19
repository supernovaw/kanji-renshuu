import { resolve } from "$app/paths";

export type Stroke = { length: number, endpoints: [number, number, number, number], path: string };

function downloadDataset(): Promise<Record<string, Stroke[]>> {
	if (typeof window === "undefined") return new Promise((r) => r({}));
	return fetch(resolve("/") + "kanjivg/jouyou.json").then(r => r.json() as any as Record<string, Stroke[]>);
}

export default downloadDataset();
