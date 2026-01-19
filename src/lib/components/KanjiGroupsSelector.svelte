<script lang="ts">
	import kanjiGrades from "$lib/assets/kanjiList";
	let { selectedKanji = $bindable() } = $props();

	const totalGroupsCount = kanjiGrades.reduce((n, g) => n + g.groups.length, 0);
	const totalKanjiCount = kanjiGrades.reduce((n, g) => n + g.count, 0);
	const expandedGrades: any = $state({});
	const selectedGroups: any = $state({});
	let globalCheckboxState = $derived(findGlobalCheckboxState());
	let selectedKanjiCount = $state(0);
	$effect(() => onSelectionChange());

	function onSelectionChange() {
		selectedKanji = Object.keys(selectedGroups)
			.filter((g) => selectedGroups[g])
			.join("");
		selectedKanjiCount = [...selectedKanji].length;
	}

	function findGlobalCheckboxState(): "none" | "some" | "all" {
		const allSelectedGroupsSet = new Set(Object.keys(selectedGroups).filter((k) => selectedGroups[k]));
		if (allSelectedGroupsSet.size === 0) return "none";
		if (allSelectedGroupsSet.size === totalGroupsCount) return "all";
		return "some";
	}

	function findGradeCheckboxState(grade: { name: string; groups: string[] }): "none" | "some" | "all" {
		const allSelectedGroupsSet = new Set(Object.keys(selectedGroups).filter((k) => selectedGroups[k]));
		const selectedInThisGrade = grade.groups.filter((g) => allSelectedGroupsSet.has(g));
		if (selectedInThisGrade.length === 0) return "none";
		if (selectedInThisGrade.length === grade.groups.length) return "all";
		return "some";
	}

	function onToggleGlobalCheckbox(e: Event) {
		if (globalCheckboxState === "all") {
			// deselect all
			kanjiGrades.forEach((g) => g.groups.forEach((g) => (selectedGroups[g] = false)));
			(e.target as HTMLInputElement).checked = false;
		} else {
			// select all
			kanjiGrades.forEach((g) => g.groups.forEach((g) => (selectedGroups[g] = true)));
			(e.target as HTMLInputElement).checked = true;
		}
	}

	function onToggleGradeCheckbox(e: Event, grade: { name: string; groups: string[] }) {
		if (findGradeCheckboxState(grade) === "all") {
			// deselect all
			grade.groups.forEach((g) => (selectedGroups[g] = false));
			(e.target as HTMLInputElement).checked = false;
		} else {
			// select all
			grade.groups.forEach((g) => (selectedGroups[g] = true));
			(e.target as HTMLInputElement).checked = true;
		}
	}
</script>

<label class="all-kanji-toggle">
	<input
		name="all-kanji-toggle"
		type="checkbox"
		checked={globalCheckboxState !== "none"}
		indeterminate={globalCheckboxState === "some"}
		oninput={onToggleGlobalCheckbox}
	/>
	{globalCheckboxState === "all" ? "Deselect" : "Select"} all kanji ({selectedKanjiCount} / {totalKanjiCount})
</label>
{#each kanjiGrades as kanjiGrade}
	{@const expanded = expandedGrades[kanjiGrade.name]}
	{@const gradeCheckboxState = findGradeCheckboxState(kanjiGrade)}
	<div class="kanji-grade" class:expanded>
		<label class="kanji-grade-header">
			<div style="flex: 1">
				<input
					name="expand-grade-toggle-{kanjiGrade.name}"
					type="checkbox"
					class="grade-expand-checkbox"
					aria-label={expanded ? "Collapse section" : "Expand section"}
					value={kanjiGrade.name}
					bind:checked={expandedGrades[kanjiGrade.name]}
				/>
				{kanjiGrade.name} ({kanjiGrade.count} kanji)
			</div>
			<svg aria-hidden="true" width="24" height="24" viewBox="0 0 100 100"><g fill="#777"><path d="M5 25 L50 70 L95 25 L100 30 L50 80 L0 30 Z"></path></g></svg>
		</label>
		<div class="expandable" inert={!expanded}>
			<label class="grade-checkbox-label">
				<input
					name="kanji-grade-toggle-{kanjiGrade.name}"
					type="checkbox"
					aria-label="Toggle entire {kanjiGrade.name}"
					oninput={(e) => onToggleGradeCheckbox(e, kanjiGrade)}
					checked={gradeCheckboxState !== "none"}
					indeterminate={gradeCheckboxState === "some"}
				/>
				{gradeCheckboxState === "all" ? "Deselect" : "Select"} all
			</label>
			<div class="groups">
				{#each kanjiGrade.groups as group, i}
					<label>
						<input name="kanji-group-toggle-{group}" type="checkbox" aria-label="Toggle group" bind:checked={selectedGroups[group]} />
						<div style="display: inline-block; min-width: 6em">Group #{i + 1}:</div>
						{group}
					</label>
				{/each}
			</div>
		</div>
	</div>
{/each}

<style>
	.all-kanji-toggle {
		font-size: 150%;
		padding-block: 10px;
		display: block;
	}

	.all-kanji-toggle input {
		transform-origin: 0% 50%;
		scale: 125%;
	}

	.kanji-grade {
		margin-block: 10px;
		border-radius: 10px;
		background-color: #0c0c0c;
	}

	.kanji-grade-header {
		font-size: 150%;
		display: flex;
		padding: 10px;
		border-radius: 10px;
	}

	.kanji-grade-header:has(input:focus-visible) {
		outline: 2px solid darkgrey;
	}

	.all-kanji-toggle:not(:has(:checked)),
	.kanji-grade:not(:has(.groups :checked)) .kanji-grade-header,
	.grade-checkbox-label:not(:has(:checked)),
	.groups label:not(:has(:checked)) {
		color: #999;
	}

	input {
		cursor: pointer;
	}

	label {
		cursor: pointer;
		transition: color 0.1s ease-out;
	}

	.grade-expand-checkbox {
		opacity: 0;
		position: absolute;
	}

	svg {
		transition: rotate 0.25s ease-out;
	}

	.kanji-grade.expanded svg {
		rotate: 0.5turn;
	}

	.expandable {
		interpolate-size: allow-keywords;
		height: 0;
		transition: height 0.25s ease-out;
		overflow: hidden;
	}

	.expanded .expandable {
		height: auto;
	}

	.grade-checkbox-label {
		display: block;
		padding: 10px;
	}

	.groups {
		column-width: 20em;
		padding: 10px;
	}

	.groups label {
		display: block;
	}
</style>
