<script lang="ts">
	import { toast, Toaster } from '@msvens/mellow-ui';
	import { page } from '$app/state';

	// Every admin action that succeeds and stays on the page returns { message }; it shows as a
	// toast. A new submit is a new page.form, so the same message shows again. Errors stay next to
	// the form they belong to.
	$effect(() => {
		const message: unknown = page.form?.message;
		if (typeof message === 'string') toast.success(message);
	});

	// The list outlives this component: don't show an old message on the next visit to the admin.
	$effect(() => () => toast.dismiss());
</script>

<Toaster />
