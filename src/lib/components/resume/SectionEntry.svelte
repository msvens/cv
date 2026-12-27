<script lang="ts">
	import type { EntryView } from '$lib/resume';
	import Markdown from './Markdown.svelte';

	let { entry }: { entry: EntryView } = $props();
</script>

<div class="mt-8 border-t border-line pt-8 first:mt-0 first:border-0 first:pt-0">
	<h3 class="text-base font-semibold text-fg sm:text-xl">
		{#if entry.link}
			<a href={entry.link} target="_blank" rel="noopener noreferrer" class="hover:underline"
				>{entry.title}</a
			>
		{:else}
			{entry.title}
		{/if}
	</h3>
	{#if entry.subtitle}
		<p class="mt-0.5 text-fg-muted italic">{entry.subtitle}</p>
	{/if}
	{#if entry.dateRange}
		<p class="mt-2 text-sm text-fg-muted">{entry.dateRange}</p>
	{/if}
	{#if entry.description}
		<div class="mt-4 text-sm leading-relaxed text-fg sm:text-base">
			<Markdown blocks={entry.description} />
		</div>
	{/if}
</div>
