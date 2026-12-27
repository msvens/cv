<script lang="ts">
	import { ConfirmDialog, IconButton } from '@msvens/mellow-ui';
	import { Trash } from 'svelte-hero-icons';
	import { enhance } from '$app/forms';

	// A trash icon that opens a dialog; only the dialog's Delete posts the form. `id` is posted for list
	// rows; a detail page's delete takes the id from its URL instead.
	let {
		action,
		id,
		confirmText,
		label = 'Delete'
	}: { action: string; id?: number; confirmText: string; label?: string } = $props();

	let open = $state(false);
</script>

<IconButton
	icon={Trash}
	title={label}
	size="small"
	class="hover:bg-danger-line/10 hover:text-danger-text"
	onclick={() => (open = true)}
/>

<ConfirmDialog
	bind:open
	title="{label}?"
	confirmLabel="Delete"
	busyLabel="Deleting…"
	color="error"
	{action}
	{enhance}
>
	{confirmText}
	{#if id !== undefined}<input type="hidden" name="id" value={id} />{/if}
</ConfirmDialog>
