<script lang="ts">
	import jouyou, { type KanjiInfo } from "$lib/assets/jouyou";
	import KanjiGroupsSelector from "$lib/components/KanjiGroupsSelector.svelte";
	import KanjiStrokeOrderPicker from "$lib/components/KanjiStrokeOrderPicker.svelte";
	import { onMount } from "svelte";

	let kanjiDataset = $state({} as Record<string, KanjiInfo>);
	jouyou.then((d) => (kanjiDataset = d));

	let selectedKanji = $state("");
	let selectedKanjiArray: string[] = $state([]);
	let currentKanji: string | undefined = $state();
	let currentKanjiToken = $state(0);

	function selectRandomKanji(mistakeMade: boolean = false) {
		if (currentKanji && mistakeMade) {
			currentKanjiToken = Math.random();
			return;
		}
		currentKanji = selectedKanjiArray[Math.floor(selectedKanjiArray.length * Math.random())];
		currentKanjiToken = Math.random();
		if (currentKanji && mistakeMade) return; // repeat same kanji when a mistake is made

		const currentKanjiIndex = selectedKanjiArray.indexOf(currentKanji!);
		if (currentKanjiIndex === -1) {
			// select random kanji
			currentKanji = selectedKanjiArray[Math.floor(selectedKanjiArray.length * Math.random())];
		} else {
			// select random kanji other than the current one
			const randIdx = Math.floor((selectedKanjiArray.length - 1) * Math.random());
			if (randIdx === currentKanjiIndex) currentKanji = selectedKanjiArray.at(-1);
			else currentKanji = selectedKanjiArray[randIdx];
		}
		getSelection()?.empty();
	}

	function fade(node: HTMLElement, { absolute }: { absolute?: boolean } = {}) {
		if (absolute) {
			node.style.position = "absolute";
			node.style.inset = "0";
		}
		const o = +getComputedStyle(node).opacity;
		return {
			duration: 250,
			easing: (t: number) => 1 - (1 - t) ** 2,
			css: (t: number) => `opacity: ${t * o}`,
		};
	}

	onMount(() => {
		(document.querySelector("#kanji-selector-dialog") as HTMLDialogElement).showModal();
	});
</script>

<button id="show-dialog-button" commandfor="kanji-selector-dialog" command="show-modal">Change Kanji Set</button>
<div style="position: relative">
	{#if currentKanji}
		{#key currentKanji}
			{@const info = kanjiDataset[currentKanji!]}
			<div class="kanji-info" in:fade|global out:fade|global={{ absolute: true }}>
				<span class="small">({info.grade}) 「{currentKanji}」</span> {info.meaning?.join("; ")}<br />
				{info.onyomi?.join("、")}<br />
				{info.kunyomi?.join("、")}
			</div>
		{/key}
	{/if}
</div>
<div class="center">
	<div id="stroke-order-picker">
		{#if currentKanji}
			{#key currentKanjiToken}
				{#key currentKanji}
					<div in:fade|global out:fade|global={{ absolute: true }}>
						<KanjiStrokeOrderPicker kanji={currentKanji} oncomplete={selectRandomKanji} />
					</div>
				{/key}
			{/key}
		{/if}
	</div>
</div>
<dialog id="kanji-selector-dialog">
	<div>
		<KanjiGroupsSelector bind:selectedKanji />
		<button
			onclick={() => {
				selectedKanjiArray = [...selectedKanji];
				selectRandomKanji();
			}}
			commandfor="kanji-selector-dialog"
			command="close">Close</button
		>
	</div>
</dialog>

<style>
	#show-dialog-button {
		background-color: #070707;
		display: block;
		margin: 16px auto;
	}

	.kanji-info {
		height: 120px;
		margin-inline: 50px;
		text-align: center;
		font-size: 150%;
	}

	span.small {
		font-size: 80%;
		color: #777;
	}

	.center {
		height: calc(100dvh - 200px);
		width: calc(100dvw - 10px);
		margin: auto;
		display: flex;
		align-items: center;
		justify-content: center;
		container-type: size;
	}

	#stroke-order-picker {
		aspect-ratio: 1;
		width: min(100cqw, 100cqh);
		position: relative;
	}

	dialog > div {
		background-color: #222;
		padding: 20px;
		width: 1200px;
		max-width: calc(100% - 40px);
		border-radius: 5px;
	}

	dialog > div > button {
		display: block;
		margin: auto;
		margin-bottom: 16px;
	}

	dialog {
		border: none;
		padding: 0;
		transition: opacity 0.2s ease-out;
		height: 80vh;
		background: none;
	}

	dialog::backdrop {
		backdrop-filter: blur(2px);
		transition: backdrop-filter 0.2s ease-out;
	}

	@starting-style {
		dialog {
			opacity: 0;
		}

		dialog::backdrop {
			backdrop-filter: blur(0);
		}
	}
</style>
