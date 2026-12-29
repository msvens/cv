<script lang="ts">
	import { Card, Checkbox, Link, Notice, Select } from '@msvens/mellow-ui';
	import { enhance } from '$app/forms';
	import DeleteButton from '$lib/components/admin/DeleteButton.svelte';
	import MarkdownEditor from '$lib/components/admin/MarkdownEditor.svelte';
	import PageHeader from '$lib/components/admin/PageHeader.svelte';
	import SubmitButton from '$lib/components/admin/SubmitButton.svelte';
	import { languageName } from '$lib/applications';
	import { formatDay } from '$lib/dates';

	let { data, form } = $props();

	const a = $derived(data.application);
	const appHref = $derived(`/admin/applications/${a.id}`);
	// After a failed save, show what was submitted; otherwise the stored letter.
	const failed = $derived(form && 'values' in form && form.values ? form.values : null);
	const v = $derived(
		failed ??
			data.letter ?? {
				body: '',
				includeContact: false,
				includeRecipient: false,
				attachCv: false,
				recipientContactId: null
			}
	);
	// Shows the recipient select while ticked; follows the stored value after each save.
	let includeRecipient = $derived(v.includeRecipient);

	let saving = $state(false);
	let copying = $state(false);

	const heading = 'font-medium text-fg';
	const sourceOptions = $derived(
		data.sources.map((source) => ({
			value: source.applicationId,
			label: `${source.company} · ${source.role} (${languageName(source.language)}, ${formatDay(source.updatedAt)})`
		}))
	);
	const recipientOptions = $derived([
		{ value: '', label: 'The company only' },
		...data.contacts.map((contact) => ({
			value: String(contact.id),
			label: contact.role ? `${contact.name} · ${contact.role}` : contact.name
		}))
	]);
</script>

<PageHeader
	title="Letter"
	subtitle="{a.company} · {a.role}"
	back={{ href: appHref, label: a.company }}
>
	{#snippet actions()}
		{#if data.letter}
			<Link href="{appHref}/letter.pdf" target="_blank" class="text-sm">View PDF</Link>
		{/if}
		<SubmitButton form="letter" pending={saving} />
		{#if data.letter}
			<span class="h-6 w-px bg-line" aria-hidden="true"></span>
			<DeleteButton action="?/delete" label="Delete letter" confirmText="Delete this letter?" />
		{/if}
	{/snippet}
</PageHeader>

<div class="space-y-8">
	{#if form && 'error' in form && form.error}
		<Notice tone="error" live>{form.error}</Notice>
	{/if}

	{#if data.letter}
		<p class="text-sm text-fg-muted">
			Saved {formatDay(data.letter.updatedAt)}. The PDF shows the saved letter: save first to see
			your changes in it.
		</p>
	{:else if data.sources.length > 0}
		<Card class="max-w-3xl">
			<form
				method="POST"
				action="?/copy"
				class="space-y-4"
				use:enhance={() => {
					copying = true;
					return async ({ update }) => {
						await update();
						copying = false;
					};
				}}
			>
				<h2 class={heading}>Start from an earlier letter</h2>
				<div class="flex flex-wrap items-center gap-2">
					<!-- Preselected: unlike a native select, this one starts empty. -->
					<Select
						aria-label="Earlier letter"
						name="from"
						options={sourceOptions}
						value={data.sources[0].applicationId}
						class="min-w-0 flex-1"
					/>
					<SubmitButton pending={copying} label="Copy" />
				</div>
				<p class="text-sm text-fg-muted">Copies the text; edit freely afterwards.</p>
			</form>
		</Card>
	{/if}

	<Card class="max-w-3xl">
		<form
			id="letter"
			method="POST"
			action="?/save"
			class="space-y-4"
			use:enhance={() => {
				saving = true;
				return async ({ update }) => {
					await update({ reset: false });
					saving = false;
				};
			}}
		>
			<p class="text-sm text-fg-muted">
				Written in {languageName(a.language)}, the application's language (set in
				<Link href={appHref}>its details</Link>).
			</p>

			<MarkdownEditor name="body" value={v.body} rows={18} label="Letter (Markdown)" />

			<fieldset class="space-y-2">
				<legend class="mb-1 text-sm font-medium text-fg">In the PDF</legend>
				<Checkbox
					name="includeContact"
					checked={v.includeContact}
					label="My name and contact details at the top"
				/>
				<Checkbox
					name="includeRecipient"
					bind:checked={includeRecipient}
					label="A recipient: {a.company}"
				/>
				{#if includeRecipient}
					<Select
						aria-label="Recipient contact"
						name="recipientContactId"
						options={recipientOptions}
						value={String(v.recipientContactId ?? '')}
						class="ml-6 w-72 max-w-[calc(100%-1.5rem)]"
					/>
				{:else if v.recipientContactId}
					<!-- Kept while the recipient is off, so ticking it again restores the choice. -->
					<input type="hidden" name="recipientContactId" value={v.recipientContactId} />
				{/if}
				<Checkbox name="attachCv" checked={v.attachCv} label="My CV after the letter" />
			</fieldset>
		</form>
	</Card>
</div>
