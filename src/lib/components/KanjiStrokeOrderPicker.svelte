<script lang="ts">
	import jouyou, { type KanjiInfo } from "$lib/assets/jouyou";
	let kanjiDataset = $state({} as Record<string, KanjiInfo>);
	jouyou.then((d) => (kanjiDataset = d));

	const { kanji, oncomplete }: { kanji: string; oncomplete: (mistakeMade: boolean) => any } = $props();
	let kanjiStrokes = $derived(kanjiDataset[kanji]?.strokes);

	let focusedStrokeEnd = $state({ i: -1, isStart: false });
	let filledInStrokes = $state(0);
	let mistakeMade = $state(false);

	// coordinates are SVG unit based
	let mouseX = $state(0);
	let mouseY = $state(0);
	let svgPixelSize = $state(100);

	let show_focused_stroke = $state(true);
	let mistakeIndicatorCircle: SVGCircleElement;

	function onpointermove(e: PointerEvent) {
		show_focused_stroke = e.pointerType !== "touch";
		mouseX = (e.offsetX / svgPixelSize) * 109;
		mouseY = (e.offsetY / svgPixelSize) * 109;
		findClosestStrokeEnd();
	}

	function onpointerdown(e: PointerEvent) {
		e.preventDefault();
		onpointermove(e);
		handleStrokePress();
	}

	function onLastStrokeTransitionEnd(e: TransitionEvent) {
		if (filledInStrokes === kanjiStrokes.length && e.propertyName === "stroke-dashoffset") oncomplete(mistakeMade);
	}

	function findClosestStrokeEnd() {
		let closest = { strokeIndex: 0, isStrokeStart: true, distance: Infinity };
		const findDistance = (x: number, y: number) => {
			return Math.hypot(x - mouseX, y - mouseY);
		};
		for (let i = filledInStrokes; i < kanjiStrokes.length; i++) {
			const endpts = kanjiStrokes[i].endpoints;
			let distance = findDistance(endpts[0], endpts[1]);
			if (distance < closest.distance) {
				closest.strokeIndex = i;
				closest.isStrokeStart = true;
				closest.distance = distance;
			}
			distance = findDistance(endpts[2], endpts[3]);
			if (distance < closest.distance) {
				closest.strokeIndex = i;
				closest.isStrokeStart = false;
				closest.distance = distance;
			}
		}
		if (closest.distance > 25) {
			focusedStrokeEnd.i = -1;
		} else {
			focusedStrokeEnd.i = closest.strokeIndex;
			focusedStrokeEnd.isStart = closest.isStrokeStart;
		}
	}

	function handleStrokePress() {
		if (focusedStrokeEnd.i === -1) {
			// no stroke pressed
			return;
		} else if (focusedStrokeEnd.isStart && focusedStrokeEnd.i === filledInStrokes) {
			// correct stroke pressed
			filledInStrokes++;
			findClosestStrokeEnd();
		} else {
			// incorrect stroke pressed
			mistakeMade = true;
			const stroke = kanjiStrokes[focusedStrokeEnd.i];
			mistakeIndicatorCircle.setAttribute("cx", String(stroke.endpoints[focusedStrokeEnd.isStart ? 0 : 2]));
			mistakeIndicatorCircle.setAttribute("cy", String(stroke.endpoints[focusedStrokeEnd.isStart ? 1 : 3]));
			mistakeIndicatorCircle.animate(
				[
					{ opacity: 0.0, fill: "#bc002d", r: 0 },
					{ opacity: 0.8, fill: "#bc002d", r: 10 },
					{ opacity: 0.0, fill: "#bc002d", r: 20 },
				],
				{ easing: "ease-out", duration: 400 },
			);
		}
	}
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	viewBox="0 0 109 109"
	class:show_focused_stroke
	bind:clientWidth={svgPixelSize}
	{onpointermove}
	{onpointerdown}
	onpointerleave={() => {
		focusedStrokeEnd.i = -1;
	}}
>
	{#each kanjiStrokes as stroke, i}
		{@const focused = focusedStrokeEnd.i === i}
		{@const filled_in = i < filledInStrokes}
		{@const ontransitionend = i === kanjiStrokes.length - 1 ? onLastStrokeTransitionEnd : undefined}
		<path d={stroke.path} style:--length={stroke.length} class:focused></path>
		<path d={stroke.path} style:--length={stroke.length} class="fillable-stroke" class:filled_in {ontransitionend}></path>
		<circle cx={stroke.endpoints[0]} cy={stroke.endpoints[1]} class:focused={!filled_in && focused && focusedStrokeEnd.isStart}></circle>
		<circle cx={stroke.endpoints[2]} cy={stroke.endpoints[3]} class:focused={!filled_in && focused && !focusedStrokeEnd.isStart}></circle>
	{/each}
	<circle bind:this={mistakeIndicatorCircle}></circle>
</svg>

<style>
	svg {
		display: block;
		touch-action: pinch-zoom;
		aspect-ratio: 1;
		width: 100%;
		height: 100%;
	}

	path {
		stroke: #ffffff20;
		stroke-width: 2.5;

		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;

		stroke-dasharray: var(--length);
		transition:
			stroke-dashoffset 0.2s ease-out,
			stroke 0.1s ease-out;
	}

	path.fillable-stroke {
		stroke: white;
		stroke-dashoffset: var(--length);
	}

	path.filled_in {
		stroke-dashoffset: 0;
	}

	svg.show_focused_stroke path.focused {
		stroke: #ffffff40;
	}

	circle {
		fill: white;
		r: 0;
		transition: r 0.1s ease-out;
	}

	svg.show_focused_stroke circle.focused {
		r: 1.25;
	}
</style>
