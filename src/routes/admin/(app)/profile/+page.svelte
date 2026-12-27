<script lang="ts">
	import { Checkbox, Notice, TextField } from '@msvens/mellow-ui';
	import { enhance } from '$app/forms';
	import BilingualField from '$lib/components/admin/BilingualField.svelte';
	import PageHeader from '$lib/components/admin/PageHeader.svelte';
	import PhotoForms from '$lib/components/admin/PhotoForms.svelte';
	import SubmitButton from '$lib/components/admin/SubmitButton.svelte';

	let { data, form } = $props();

	// After a failed save, show what was submitted (with the errors); otherwise the stored profile.
	const p = $derived(form && 'values' in form ? form.values : data.profile);
	const errors: Partial<Record<string, string[]>> = $derived(
		(form && 'errors' in form && form.errors) || {}
	);
	let pending = $state(false);
</script>

<PageHeader title="Profile">
	{#snippet actions()}
		{#if p}<SubmitButton form="profile" {pending} />{/if}
	{/snippet}
</PageHeader>

{#if !p}
	<Notice tone="error">There is no profile yet (run pnpm db:seed).</Notice>
{:else}
	<PhotoForms
		photoUrl={data.profile?.photoUrl ?? null}
		error={form && 'photoError' in form ? form.photoError : undefined}
		urlValue={form && 'photoUrlValue' in form ? form.photoUrlValue : undefined}
	/>

	<form
		id="profile"
		method="POST"
		action="?/save"
		class="max-w-3xl space-y-6"
		use:enhance={() => {
			pending = true;
			return async ({ update }) => {
				await update({ reset: false });
				pending = false;
			};
		}}
	>
		{#if form && 'errors' in form}
			<Notice tone="error" live>Please fix the fields marked below.</Notice>
		{:else if form && 'error' in form && form.error}
			<Notice tone="error" live>{form.error}</Notice>
		{/if}

		<TextField label="Name" name="name" value={p.name} required error={errors.name?.join(' ')} />
		<BilingualField
			label="Title"
			nameEn="titleEn"
			nameSv="titleSv"
			valueEn={p.titleEn}
			valueSv={p.titleSv}
			errorsEn={errors.titleEn}
			errorsSv={errors.titleSv}
		/>
		<TextField
			label="Email"
			name="email"
			type="email"
			value={p.email}
			required
			error={errors.email?.join(' ')}
		/>
		<TextField label="Phone" name="phone" value={p.phone} error={errors.phone?.join(' ')} />
		<BilingualField
			label="Location"
			nameEn="locationEn"
			nameSv="locationSv"
			valueEn={p.locationEn}
			valueSv={p.locationSv}
			errorsEn={errors.locationEn}
			errorsSv={errors.locationSv}
		/>

		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<div class="space-y-2">
				<TextField
					label="GitHub username"
					name="github"
					value={p.github}
					hint="Username only. Filled from your GitHub login when empty."
					error={errors.github?.join(' ')}
				/>
				<Checkbox label="Show GitHub link" name="showGithub" checked={p.showGithub} />
			</div>
			<div class="space-y-2">
				<TextField
					label="LinkedIn username"
					name="linkedin"
					value={p.linkedin}
					hint="Username only: the part after linkedin.com/in/"
					error={errors.linkedin?.join(' ')}
				/>
				<Checkbox label="Show LinkedIn link" name="showLinkedin" checked={p.showLinkedin} />
			</div>
		</div>

		<Checkbox label="Available for opportunities" name="available" checked={p.available} />

		<BilingualField
			label="Bio (Markdown)"
			nameEn="bioEn"
			nameSv="bioSv"
			valueEn={p.bioEn}
			valueSv={p.bioSv}
			markdown
			rows={14}
			errorsEn={errors.bioEn}
			errorsSv={errors.bioSv}
		/>
	</form>
{/if}
