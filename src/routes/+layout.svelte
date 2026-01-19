<script lang="ts">
	import favicon from "$lib/assets/favicon.png";

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>漢字練習</title>
	<style>
		:root {
			color-scheme: dark;
			font-family: system-ui;
		}

		body {
			margin: 0;
			height: 100dvh;
			display: flow-root;
		}

		button {
			padding: 6px 9px 7px 9px;
			background-color: #111;
			color: inherit;
			font: inherit;
			transition: 0.1s ease-out;
			user-select: none;
			cursor: pointer;
			border: none;
			border-radius: 15px;
			outline: 2px solid transparent;
		}

		button:hover,
		button:focus-visible {
			background-color: #171717;
			outline: 2px solid #666;
		}

		button:active:not(:disabled) {
			translate: 0 3px;
		}
	</style>
</svelte:head>

{@render children()}
