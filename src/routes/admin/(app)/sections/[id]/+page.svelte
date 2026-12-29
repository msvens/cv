<script lang="ts">
	import { Button, Card, Checkbox, Notice, Select, TextField } from '@msvens/mellow-ui';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { enhance } from '$app/forms';
	import BilingualField from '$lib/components/admin/BilingualField.svelte';
	import DeleteButton from '$lib/components/admin/DeleteButton.svelte';
	import ItemFields from '$lib/components/admin/ItemFields.svelte';
	import PageHeader from '$lib/components/admin/PageHeader.svelte';
	import ReorderButtons from '$lib/components/admin/ReorderButtons.svelte';
	import SubmitButton from '$lib/components/admin/SubmitButton.svelte';

	let { data, form } = $props();

	const section = $derived(data.section);
	const chips = $derived(section.displayType === 'chips');

	// A failed save names the form it came from; that form reopens with what was typed.
	const target = $derived(form && 'target' in form ? form.target : null);
	const failedValues = $derived(form && 'values' in form && form.values ? form.values : null);
	const errors: Partial<Record<string, string[]>> = $derived(
		(form && 'errors' in form && form.errors) || {}
	);

	let editingSection = $state(false);
	let editingItem: number | null = $state(null);
	let addingItem = $state(false);
	let pending = $state(false);

	// Shared enhance: on success, close whatever form was open.
	const closeOnSuccess: SubmitFunction = () => {
		pending = true;
		return async ({ result, update }) => {
			await update();
			pending = false;
			if (result.type === 'success') {
				editingSection = false;
				editingItem = null;
				addingItem = false;
			}
		};
	};

	// Narrow the failed submission to the form it came from (each has a field the other lacks).
	const failedSection = $derived(failedValues && 'slug' in failedValues ? failedValues : null);
	const failedItem = $derived(failedValues && 'titleEn' in failedValues ? failedValues : null);
	const sectionValues = $derived(target === 'section' && failedSection ? failedSection : section);
	const sectionFormOpen = $derived(editingSection || target === 'section');
	const details = $derived(
		`${section.slug} · ${section.displayType}${!section.visible ? ' · hidden' : ''}${!section.showInPdf ? ' · not in PDF' : ''}`
	);
	const itemsText = (n: number) => (n === 1 ? '1 item' : `${n} items`);
	const DISPLAY_TYPES = [
		{ value: 'entries', label: 'Entries (full items)' },
		{ value: 'chips', label: 'Chips (tags)' }
	];
</script>

<div class="space-y-8">
	<PageHeader
		title={section.labelEn}
		subtitle={sectionFormOpen ? undefined : details}
		back={{ href: '/admin/sections', label: 'Sections' }}
	>
		{#snippet actions()}
			{#if !sectionFormOpen}
				<Button variant="text" compact onclick={() => (editingSection = true)}>Edit section</Button>
			{/if}
			<DeleteButton
				action="?/delete"
				label="Delete section"
				confirmText={data.items.length > 0
					? `Delete “${section.labelEn}” and its ${itemsText(data.items.length)}?`
					: `Delete “${section.labelEn}”?`}
			/>
		{/snippet}
	</PageHeader>

	{#if form && 'error' in form && form.error}
		<Notice tone="error" live>{form.error}</Notice>
	{/if}

	{#if sectionFormOpen}
		<Card>
			<form method="POST" action="?/update" class="space-y-4" use:enhance={closeOnSuccess}>
				<h2 class="font-medium text-fg">Edit section</h2>
				<TextField
					label="Slug"
					name="slug"
					value={sectionValues.slug}
					required
					error={errors.slug?.join(' ')}
				/>
				<BilingualField
					label="Label"
					nameEn="labelEn"
					nameSv="labelSv"
					valueEn={sectionValues.labelEn}
					valueSv={sectionValues.labelSv}
					errorsEn={errors.labelEn}
					errorsSv={errors.labelSv}
				/>
				<Select
					label="Display type"
					name="displayType"
					options={DISPLAY_TYPES}
					value={sectionValues.displayType}
				/>
				<div class="space-y-2">
					<Checkbox label="Visible on website" name="visible" checked={sectionValues.visible} />
					<Checkbox label="Include in PDF" name="showInPdf" checked={sectionValues.showInPdf} />
				</div>
				<div class="flex gap-2">
					<SubmitButton {pending} />
					<Button variant="text" onclick={() => (editingSection = false)}>Cancel</Button>
				</div>
			</form>
		</Card>
	{/if}

	<section class="space-y-4">
		<h2 class="text-lg font-medium text-fg">
			Items ({data.items.length})
		</h2>
		<ul class="space-y-2">
			{#each data.items as item, i (item.id)}
				<li>
					{#if editingItem === item.id || target === String(item.id)}
						<Card>
							<form
								method="POST"
								action="?/updateItem"
								class="space-y-4"
								use:enhance={closeOnSuccess}
							>
								<input type="hidden" name="id" value={item.id} />
								<ItemFields
									{chips}
									idPrefix="item-{item.id}"
									values={target === String(item.id) && failedItem ? failedItem : item}
									errors={target === String(item.id) ? errors : {}}
								/>
								<div class="flex gap-2">
									<SubmitButton {pending} />
									<Button variant="text" onclick={() => (editingItem = null)}>Cancel</Button>
								</div>
							</form>
						</Card>
					{:else}
						<Card class="flex items-center gap-3 p-3">
							<div class="min-w-0 flex-1">
								<span class="text-sm font-medium text-fg">{item.titleEn}</span>
								{#if item.subtitleEn}<span class="ml-2 text-xs text-fg-muted"
										>{item.subtitleEn}</span
									>{/if}
							</div>
							<div class="flex shrink-0 items-center gap-3">
								<Button variant="text" compact onclick={() => (editingItem = item.id)}>Edit</Button>
								<DeleteButton
									action="?/deleteItem"
									id={item.id}
									confirmText="Delete “{item.titleEn}”?"
								/>
							</div>
							<ReorderButtons
								action="?/moveItem"
								id={item.id}
								isFirst={i === 0}
								isLast={i === data.items.length - 1}
							/>
						</Card>
					{/if}
				</li>
			{/each}
		</ul>

		{#if addingItem || target === 'new-item'}
			<Card>
				<form method="POST" action="?/createItem" class="space-y-4" use:enhance={closeOnSuccess}>
					<h3 class="font-medium text-fg">New item</h3>
					<ItemFields
						{chips}
						idPrefix="new-item"
						values={target === 'new-item' && failedItem ? failedItem : {}}
						errors={target === 'new-item' ? errors : {}}
					/>
					<div class="flex gap-2">
						<SubmitButton {pending} label="Add" />
						<Button variant="text" onclick={() => (addingItem = false)}>Cancel</Button>
					</div>
				</form>
			</Card>
		{:else}
			<Button variant="outlined" onclick={() => (addingItem = true)}>+ New item</Button>
		{/if}
	</section>
</div>
