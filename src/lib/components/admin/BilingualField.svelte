<script lang="ts">
	import { TextField } from '@msvens/mellow-ui';
	import MarkdownEditor from './MarkdownEditor.svelte';

	let {
		label,
		nameEn,
		nameSv,
		valueEn = '',
		valueSv = '',
		markdown = false,
		rows = 4,
		errorsEn,
		errorsSv,
		idPrefix
	}: {
		label: string;
		nameEn: string;
		nameSv: string;
		valueEn?: string | null;
		valueSv?: string | null;
		markdown?: boolean;
		rows?: number;
		errorsEn?: string[];
		errorsSv?: string[];
		/** Keeps element ids unique when several forms with the same fields share a page. */
		idPrefix?: string;
	} = $props();

	const idOf = (name: string) => (idPrefix ? `${idPrefix}-${name}` : name);

	const fields = $derived([
		{ name: nameEn, value: valueEn ?? '', lang: 'EN', errors: errorsEn },
		{ name: nameSv, value: valueSv ?? '', lang: 'SV', errors: errorsSv }
	]);
</script>

<fieldset class="space-y-2">
	<legend class="text-sm font-medium text-fg">{label}</legend>
	<div class={['grid grid-cols-1 gap-3', !markdown && 'md:grid-cols-2']}>
		{#each fields as field (field.name)}
			<div>
				{#if markdown}
					<MarkdownEditor
						name={field.name}
						id={idOf(field.name)}
						value={field.value}
						{rows}
						label={field.lang}
					/>
					{#if field.errors}
						<p class="mt-1 text-xs text-danger-text">{field.lang}: {field.errors.join(' ')}</p>
					{/if}
				{:else}
					<TextField
						id={idOf(field.name)}
						name={field.name}
						label={field.lang}
						value={field.value}
						error={field.errors && `${field.lang}: ${field.errors.join(' ')}`}
					/>
				{/if}
			</div>
		{/each}
	</div>
</fieldset>
