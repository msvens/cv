<script lang="ts">
	import { Button, Notice } from '@msvens/mellow-ui';
	import { getTranslation } from '$lib/translations';

	let { data } = $props();

	const t = $derived(getTranslation(data.lang).admin);
</script>

<svelte:head>
	<title>{t.title}</title>
</svelte:head>

<main class="flex min-h-[60vh] items-center justify-center px-6">
	<div class="space-y-6 text-center">
		<h1 class="text-2xl font-light text-fg">{t.title}</h1>
		<p class="text-fg-muted">{t.signInIntro}</p>
		{#if data.denied}
			<Notice tone="error" live>{t.accessDenied}</Notice>
		{/if}
		<form method="POST">
			<Button type="submit" color="primary">{t.signIn}</Button>
		</form>
	</div>
</main>
