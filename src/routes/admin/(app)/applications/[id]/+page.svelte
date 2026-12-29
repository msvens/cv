<script lang="ts">
	import { Button, Card, Link, Notice, Select, TextField } from '@msvens/mellow-ui';
	import { enhance } from '$app/forms';
	import {
		LANGUAGE_NAMES,
		STATUSES,
		STATUS_LABELS,
		attentionLabel,
		languageName,
		statusLabel
	} from '$lib/applications';
	import type { SubmitFunction } from '@sveltejs/kit';
	import ContactFields from '$lib/components/admin/ContactFields.svelte';
	import DeleteButton from '$lib/components/admin/DeleteButton.svelte';
	import PageHeader from '$lib/components/admin/PageHeader.svelte';
	import SubmitButton from '$lib/components/admin/SubmitButton.svelte';
	import { formatDay, formatDayTime } from '$lib/dates';
	import { safeHref } from '$lib/markdown';
	import { snapshotLabel } from '$lib/snapshots';

	let { data, form } = $props();

	const a = $derived(data.application);
	// A failed contact save names its form (`target`: 'new-contact' or the contact's id); a failed
	// details save has none. Each form shows only its own submission and errors.
	const target = $derived(form && 'target' in form ? form.target : null);
	const failed = $derived(form && 'values' in form && form.values ? form.values : null);
	const failedDetails = $derived(!target && failed && 'company' in failed ? failed : null);
	const failedContact = $derived(target && failed && 'name' in failed ? failed : null);
	// After a failed save, show what was submitted (with the errors); otherwise the stored values.
	const v = $derived(failedDetails ?? a);
	const allErrors: Partial<Record<string, string[]>> = $derived(
		(form && 'errors' in form && form.errors) || {}
	);
	const errors = $derived(target ? {} : allErrors);
	const contactErrors = (formId: string) => (target === formId ? allErrors : {});
	const contactValuesFor = <T,>(formId: string, stored: T) =>
		target === formId && failedContact ? failedContact : stored;

	let editingContact: number | null = $state(null);
	let addingContact = $state(false);
	let savingContact = $state(false);
	// On success, close whichever contact form was open.
	const closeOnSuccess: SubmitFunction = () => {
		savingContact = true;
		return async ({ result, update }) => {
			await update();
			savingContact = false;
			if (result.type === 'success') {
				editingContact = null;
				addingContact = false;
			}
		};
	};
	const adHref = $derived(a.adUrl ? safeHref(a.adUrl) : null);

	let saving = $state(false);
	let changing = $state(false);
	let savingSnapshot = $state(false);
	const snapshotting: SubmitFunction = () => {
		savingSnapshot = true;
		return async ({ update }) => {
			await update();
			savingSnapshot = false;
		};
	};
	// Offered right after a move to Applied (R8); goes away with the next submission.
	const offerSnapshot = $derived(form && 'offerSnapshot' in form && form.offerSnapshot);

	const statusOptions = STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }));
	const languageOptions = Object.entries(LANGUAGE_NAMES).map(([value, label]) => ({
		value,
		label
	}));
	const heading = 'font-medium text-fg';
</script>

<PageHeader
	title="{a.company} · {a.role}"
	back={{ href: '/admin/applications', label: 'Applications' }}
>
	{#snippet actions()}
		<SubmitButton form="details" pending={saving} />
		<span class="h-6 w-px bg-line" aria-hidden="true"></span>
		<DeleteButton
			action="?/delete"
			label="Delete application"
			confirmText="Delete “{a.company} · {a.role}” with its timeline, contacts, letter and snapshots?"
		/>
	{/snippet}
</PageHeader>

<div class="space-y-8">
	{#if data.attention}
		<Notice tone={data.attention.kind === 'overdue' ? 'error' : 'warning'} class="max-w-3xl">
			{attentionLabel(data.attention)}
		</Notice>
	{/if}

	{#if form && 'error' in form && form.error}
		<Notice tone="error" live>{form.error}</Notice>
	{/if}

	<Card as="section" class="max-w-3xl space-y-4" aria-labelledby="status-heading">
		<h2 id="status-heading" class={heading}>Status</h2>
		<form
			method="POST"
			action="?/changeStatus"
			class="flex flex-wrap items-center gap-2"
			use:enhance={() => {
				changing = true;
				return async ({ update }) => {
					await update({ reset: false });
					changing = false;
				};
			}}
		>
			<Select
				aria-label="Status"
				name="status"
				options={statusOptions}
				value={a.status}
				class="w-48"
			/>
			<SubmitButton pending={changing} label="Change status" />
		</form>
		<ol class="space-y-1 text-sm text-fg-muted">
			{#each data.timeline as change (change.id)}
				<li>{statusLabel(change.status)} · {formatDay(change.changedAt)}</li>
			{/each}
		</ol>
	</Card>

	<Card class="max-w-3xl">
		<form
			id="details"
			method="POST"
			action="?/update"
			class="space-y-4"
			use:enhance={() => {
				saving = true;
				return async ({ update }) => {
					await update({ reset: false });
					saving = false;
				};
			}}
		>
			<h2 class={heading}>Details</h2>
			{#if failedDetails}
				<Notice tone="error" live>Please fix the fields marked below.</Notice>
			{/if}
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<TextField
					label="Company"
					name="company"
					value={v.company}
					required
					error={errors.company?.join(' ')}
				/>
				<TextField
					label="Role"
					name="role"
					value={v.role}
					required
					error={errors.role?.join(' ')}
				/>
				<Select
					label="Language"
					name="language"
					options={languageOptions}
					value={v.language}
					hint="The letter and the CV you send follow it."
					error={errors.language?.join(' ')}
				/>
				<TextField
					label="Location"
					name="location"
					value={v.location}
					error={errors.location?.join(' ')}
				/>
				<TextField
					label="Link to the ad"
					name="adUrl"
					value={v.adUrl}
					placeholder="https://…"
					error={errors.adUrl?.join(' ')}
				/>
				<TextField
					label="Deadline"
					name="deadline"
					type="date"
					value={v.deadline}
					error={errors.deadline?.join(' ')}
				/>
				<TextField
					label="Applied"
					name="appliedOn"
					type="date"
					value={v.appliedOn}
					hint="Filled in when the status changes to Applied."
					error={errors.appliedOn?.join(' ')}
				/>
			</div>
			{#if adHref}
				<Link href={adHref} target="_blank" rel="noopener noreferrer" class="text-sm"
					>Open the ad</Link
				>
			{/if}
			<TextField label="Notes" name="notes" rows={6} value={v.notes} />
			<TextField
				label="The job ad"
				name="adText"
				rows={10}
				placeholder="Paste the ad's text, so it's kept after the ad is taken down."
				value={v.adText}
			/>
		</form>
	</Card>

	<Card as="section" class="max-w-3xl space-y-4" aria-labelledby="contacts-heading">
		<h2 id="contacts-heading" class={heading}>Contacts</h2>
		{#if data.contacts.length === 0 && !(addingContact || target === 'new-contact')}
			<p class="text-sm text-fg-muted">No contacts yet.</p>
		{/if}
		<ul class="space-y-2">
			{#each data.contacts as contact (contact.id)}
				{@const formId = String(contact.id)}
				<li>
					{#if editingContact === contact.id || target === formId}
						<Card class="max-w-3xl">
							<form
								method="POST"
								action="?/updateContact"
								class="space-y-4"
								use:enhance={closeOnSuccess}
							>
								<input type="hidden" name="id" value={contact.id} />
								<ContactFields
									idPrefix="contact-{contact.id}"
									values={contactValuesFor(formId, contact)}
									errors={contactErrors(formId)}
								/>
								<div class="flex gap-2">
									<SubmitButton pending={savingContact} />
									<Button variant="text" onclick={() => (editingContact = null)}>Cancel</Button>
								</div>
							</form>
						</Card>
					{:else}
						<Card class="flex items-start gap-3 p-3 text-sm">
							<div class="min-w-0 flex-1 space-y-0.5">
								<p>
									<span class="font-medium text-fg">{contact.name}</span>{#if contact.role}<span
											class="text-fg-muted"
										>
											· {contact.role}</span
										>{/if}
								</p>
								{#if contact.email || contact.phone}
									<p class="flex flex-wrap gap-x-4">
										{#if contact.email}<Link href="mailto:{contact.email}">{contact.email}</Link
											>{/if}
										{#if contact.phone}<Link href="tel:{contact.phone}">{contact.phone}</Link>{/if}
									</p>
								{/if}
								{#if contact.note}
									<p class="whitespace-pre-line text-fg-muted">
										{contact.note}
									</p>
								{/if}
							</div>
							<div class="flex shrink-0 items-center gap-2">
								<Button variant="text" compact onclick={() => (editingContact = contact.id)}
									>Edit</Button
								>
								<DeleteButton
									action="?/deleteContact"
									id={contact.id}
									label="Delete contact"
									confirmText="Delete “{contact.name}”?"
								/>
							</div>
						</Card>
					{/if}
				</li>
			{/each}
		</ul>

		{#if addingContact || target === 'new-contact'}
			<Card class="max-w-3xl">
				<form method="POST" action="?/addContact" class="space-y-4" use:enhance={closeOnSuccess}>
					<h3 class={heading}>New contact</h3>
					<ContactFields
						idPrefix="new-contact"
						values={contactValuesFor('new-contact', {})}
						errors={contactErrors('new-contact')}
					/>
					<div class="flex gap-2">
						<SubmitButton pending={savingContact} label="Add" />
						<Button variant="text" onclick={() => (addingContact = false)}>Cancel</Button>
					</div>
				</form>
			</Card>
		{:else}
			<Button variant="outlined" onclick={() => (addingContact = true)}>+ Add contact</Button>
		{/if}
	</Card>

	<Card as="section" class="max-w-3xl space-y-4" aria-labelledby="letter-heading">
		<h2 id="letter-heading" class={heading}>Letter</h2>
		{#if data.letter}
			<div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
				<p class="text-fg-muted">
					{languageName(a.language)}{data.letter.attachCv ? ' · with CV' : ''} · updated {formatDay(
						data.letter.updatedAt
					)}
				</p>
				<Link href="/admin/applications/{a.id}/letter">Edit</Link>
				<Link href="/admin/applications/{a.id}/letter.pdf" target="_blank">View PDF</Link>
			</div>
		{:else}
			<p class="text-sm text-fg-muted">No letter yet.</p>
			<Button variant="outlined" href="/admin/applications/{a.id}/letter">Write a letter</Button>
		{/if}
	</Card>

	<Card as="section" class="max-w-3xl space-y-4" aria-labelledby="snapshots-heading">
		<h2 id="snapshots-heading" class={heading}>Snapshots</h2>
		<p class="text-sm text-fg-muted">
			A frozen copy of what you sent. Later edits to the letter or the CV don't change it.
		</p>
		{#if offerSnapshot}
			<Notice tone="info">
				<p class="mb-3 font-medium">Marked as Applied. Save what you sent?</p>
				{@render saveButtons()}
			</Notice>
		{:else}
			{@render saveButtons()}
		{/if}
		{#if data.snapshots.length === 0}
			<p class="text-sm text-fg-muted">No snapshots yet.</p>
		{:else}
			<ul class="space-y-2">
				{#each data.snapshots as snapshot (snapshot.id)}
					<Card as="li" class="flex items-center gap-3 p-3 text-sm">
						<Link
							class="min-w-0 flex-1"
							href="/admin/applications/{a.id}/snapshots/{snapshot.id}"
							target="_blank">{snapshotLabel(snapshot.kind)}</Link
						>
						<span class="text-fg-muted"
							>{languageName(snapshot.language)} · {formatDayTime(snapshot.createdAt)}</span
						>
						<DeleteButton
							action="?/deleteSnapshot"
							id={snapshot.id}
							label="Delete snapshot"
							confirmText="Delete the {snapshotLabel(snapshot.kind)} snapshot from {formatDayTime(
								snapshot.createdAt
							)}? It can't be recreated."
						/>
					</Card>
				{/each}
			</ul>
		{/if}
	</Card>
</div>

{#snippet saveButtons()}
	<!-- Both in the application's language, set in Details. -->
	<div class="flex flex-wrap items-center gap-2">
		{#if data.letter}
			<form method="POST" action="?/saveSnapshot" use:enhance={snapshotting}>
				<input type="hidden" name="what" value="letter" />
				<SubmitButton
					pending={savingSnapshot}
					label={data.letter.attachCv ? 'Save the letter + CV' : 'Save the letter'}
				/>
			</form>
		{/if}
		<form method="POST" action="?/saveSnapshot" use:enhance={snapshotting}>
			<input type="hidden" name="what" value="cv" />
			<SubmitButton pending={savingSnapshot} label="Save the CV only" />
		</form>
	</div>
{/snippet}
