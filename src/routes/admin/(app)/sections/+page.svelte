<script lang="ts">
	import { Button, Card, Checkbox, Notice, Select, TextField } from '@msvens/mellow-ui';
	import { enhance } from '$app/forms';
	import BilingualField from '$lib/components/admin/BilingualField.svelte';
	import DeleteButton from '$lib/components/admin/DeleteButton.svelte';
	import PageHeader from '$lib/components/admin/PageHeader.svelte';
	import ReorderButtons from '$lib/components/admin/ReorderButtons.svelte';
	import SubmitButton from '$lib/components/admin/SubmitButton.svelte';

	let { data, form } = $props();

	// A failed create comes back with the submitted values: keep the form open with them.
	const failed = $derived(form && 'values' in form && form.values ? form.values : null);
	const errors: Partial<Record<string, string[]>> = $derived(
		(form && 'errors' in form && form.errors) || {}
	);
	let showNew = $state(false);
	let pending = $state(false);

	const itemsText = (n: number) => (n === 1 ? '1 item' : `${n} items`);
	const DISPLAY_TYPES = [
		{ value: 'entries', label: 'Entries (full items)' },
		{ value: 'chips', label: 'Chips (tags)' }
	];
</script>

<PageHeader title="Sections" />

<div class="space-y-4">
	{#if form && 'error' in form && form.error}
		<Notice tone="error" live>{form.error}</Notice>
	{/if}

	<ul class="space-y-2">
		{#each data.sections as section, i (section.id)}
			<Card as="li" class="flex items-center gap-3">
				<div class="min-w-0 flex-1">
					<a href="/admin/sections/{section.id}" class="font-medium text-fg hover:underline"
						>{section.labelEn}</a
					>
					<span class="ml-2 text-xs text-fg-muted"
						>{section.slug} · {section.displayType} · {itemsText(
							section.itemCount
						)}{!section.visible ? ' · hidden' : ''}{!section.showInPdf ? ' · not in PDF' : ''}</span
					>
				</div>
				<DeleteButton
					action="?/delete"
					id={section.id}
					confirmText={section.itemCount > 0
						? `Delete “${section.labelEn}” and its ${itemsText(section.itemCount)}?`
						: `Delete “${section.labelEn}”?`}
				/>
				<ReorderButtons
					action="?/move"
					id={section.id}
					isFirst={i === 0}
					isLast={i === data.sections.length - 1}
				/>
			</Card>
		{/each}
	</ul>

	{#if showNew || failed}
		<Card>
			<form
				method="POST"
				action="?/create"
				class="space-y-4"
				use:enhance={() => {
					pending = true;
					return async ({ result, update }) => {
						await update();
						pending = false;
						if (result.type === 'success') showNew = false;
					};
				}}
			>
				<h2 class="font-medium text-fg">New section</h2>
				{#if failed}
					<Notice tone="error" live>Please fix the fields marked below.</Notice>
				{/if}
				<TextField
					label="Slug"
					name="slug"
					value={failed?.slug}
					placeholder="e.g. certifications"
					hint="A short, unique id: lowercase letters, digits and hyphens."
					required
					error={errors.slug?.join(' ')}
				/>
				<BilingualField
					label="Label"
					nameEn="labelEn"
					nameSv="labelSv"
					valueEn={failed?.labelEn}
					valueSv={failed?.labelSv}
					errorsEn={errors.labelEn}
					errorsSv={errors.labelSv}
				/>
				<Select
					label="Display type"
					name="displayType"
					options={DISPLAY_TYPES}
					value={failed?.displayType ?? 'entries'}
				/>
				<div class="space-y-2">
					<Checkbox label="Visible on website" name="visible" checked={failed?.visible ?? true} />
					<Checkbox label="Include in PDF" name="showInPdf" checked={failed?.showInPdf ?? true} />
				</div>
				<div class="flex gap-2">
					<SubmitButton {pending} label="Create" />
					<Button variant="text" onclick={() => (showNew = false)}>Cancel</Button>
				</div>
			</form>
		</Card>
	{:else}
		<Button variant="outlined" onclick={() => (showNew = true)}>+ New section</Button>
	{/if}
</div>
