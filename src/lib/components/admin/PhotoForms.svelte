<script lang="ts">
	import { Button, Card, ConfirmDialog, Notice, TextField } from '@msvens/mellow-ui';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { enhance } from '$app/forms';
	import SubmitButton from './SubmitButton.svelte';

	// The profile photo: upload one (stored and resized by the server), or link an existing image
	// as-is, or remove it. One photo at a time — each replaces the other.
	let {
		photoUrl,
		error,
		urlValue
	}: { photoUrl: string | null; error?: string; urlValue?: string } = $props();

	/** Same limit as the server (MAX_UPLOAD_BYTES); checked here too so nothing big is sent. */
	const MAX_BYTES = 10 * 1024 * 1024;

	const uploaded = $derived(photoUrl?.startsWith('/photo?') ?? false);
	let pending = $state(false);
	let confirmRemove = $state(false);

	// Choosing a file (OK in the file dialog) uploads it at once — that is the decision to
	// replace the photo. Only a file over the limit is stopped here, before anything is sent.
	let fileInput: HTMLInputElement | undefined = $state();
	let uploadForm: HTMLFormElement | undefined = $state();
	let uploading: string | null = $state(null);
	let tooLarge: string | null = $state(null);

	function onChoose() {
		const file = fileInput?.files?.[0];
		if (!file) return;
		if (file.size > MAX_BYTES) {
			tooLarge = file.name;
			fileInput!.value = '';
			return;
		}
		tooLarge = null;
		uploading = file.name;
		uploadForm?.requestSubmit();
	}

	const busy: SubmitFunction = () => {
		pending = true;
		return async ({ result, update }) => {
			await update({ reset: false });
			pending = false;
			uploading = null;
			if (result.type === 'success' && fileInput) fileInput.value = '';
		};
	};
</script>

<Card as="section" class="mb-8 max-w-3xl space-y-4" aria-labelledby="photo-heading">
	<h2 id="photo-heading" class="font-medium text-fg">Photo</h2>
	{#if error}<Notice tone="error" live>{error}</Notice>{/if}

	<div class="flex items-center gap-4">
		{#if photoUrl}
			<img
				src={photoUrl}
				alt="Current profile"
				referrerpolicy="no-referrer"
				class="h-24 w-24 rounded-full object-cover"
			/>
		{:else}
			<p class="text-sm text-fg-muted">No photo</p>
		{/if}
		{#if photoUrl}
			<Button
				variant="outlined"
				color="error"
				disabled={pending}
				onclick={() => (confirmRemove = true)}>Remove photo</Button
			>
		{/if}
	</div>

	<form
		bind:this={uploadForm}
		method="POST"
		action="?/uploadPhoto"
		enctype="multipart/form-data"
		class="space-y-2"
		use:enhance={busy}
	>
		<!-- Not `disabled` while uploading: a disabled input is left out of the submitted form. The
		     button is disabled instead. -->
		<input
			bind:this={fileInput}
			name="photo"
			type="file"
			accept="image/*"
			aria-label="Photo file"
			class="hidden"
			onchange={onChoose}
		/>
		<Button variant="outlined" disabled={pending} onclick={() => fileInput?.click()}>
			{uploading ? `Uploading ${uploading}…` : 'Choose image…'}
		</Button>
		{#if tooLarge}
			<Notice tone="error" live>{tooLarge} is larger than 10 MB. Choose a smaller image.</Notice>
		{/if}
		<p class="mt-1 text-xs text-fg-muted">
			Any image up to 10 MB; choosing one replaces the current photo. It is scaled to 256×256 and
			cropped to a square.
		</p>
	</form>

	<form method="POST" action="?/setPhotoUrl" use:enhance={busy}>
		<TextField
			label="…or use an image URL"
			name="photoUrl"
			placeholder="https://…"
			hint="https only, shown as-is (not resized), so link a small image (≈256 px)."
			value={urlValue ?? (uploaded ? '' : (photoUrl ?? ''))}
		>
			{#snippet action()}<SubmitButton {pending} label="Use URL" />{/snippet}
		</TextField>
	</form>
</Card>

<ConfirmDialog
	bind:open={confirmRemove}
	title="Remove photo?"
	confirmLabel="Remove"
	busyLabel="Removing…"
	color="error"
	action="?/removePhoto"
	{enhance}
>
	{uploaded
		? "The uploaded photo is deleted and can't be brought back."
		: 'The link to the image is removed. The image itself is not touched.'}
</ConfirmDialog>
