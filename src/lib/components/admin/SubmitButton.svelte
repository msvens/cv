<script lang="ts">
	import { Button } from '@msvens/mellow-ui';

	// `form` is the id of the form to submit, for a button placed outside it (the page header).
	let {
		pending = false,
		label = 'Save',
		form
	}: { pending?: boolean; label?: string; form?: string } = $props();
</script>

<Button type="submit" color="primary" {form} disabled={pending} class="whitespace-nowrap">
	{pending ? 'Saving…' : label}
</Button>
