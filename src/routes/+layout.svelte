<script lang="ts">
	import '@fontsource-variable/geist';
	import '@fontsource-variable/geist-mono';
	import { preventFieldZoom } from '@msvens/mellow-ui';
	import { onMount } from 'svelte';
	import './layout.css';
	import AttentionNotice from '$lib/components/layout/AttentionNotice.svelte';
	import Footer from '$lib/components/layout/Footer.svelte';
	import TopBar from '$lib/components/layout/TopBar.svelte';
	import { socialLinks } from '$lib/social';
	import { theme } from '$lib/stores/theme';
	import { getTranslation } from '$lib/translations';

	let { data, children } = $props();

	const links = $derived(socialLinks(data.profile));
	const meta = $derived(getTranslation(data.lang).meta);
	const name = $derived(data.profile?.name ?? null);

	onMount(() => theme.init());
	onMount(preventFieldZoom);
</script>

<svelte:head>
	<title>{name ? `${name} — ${meta.resume}` : meta.resume}</title>
	{#if name}
		<meta name="description" content="{meta.descriptionOf} {name}" />
	{/if}
</svelte:head>

<div class="flex min-h-screen flex-col font-sans">
	<TopBar lang={data.lang} {links} />
	<AttentionNotice attention={data.attention} lang={data.lang} />
	<div class="flex-1">
		{@render children()}
	</div>
	<Footer lang={data.lang} {name} {links} updatedAt={data.profile?.updatedAt ?? null} />
</div>
