<script lang="ts">
	/**
	 * The site bar: mellow-ui's `Navbar`, lined up with the page's column. The social links stay in the
	 * bar on phones too, so there is no phone menu.
	 */
	import { Button, IconButton, Navbar } from '@msvens/mellow-ui';
	import { ArrowDownTray, Icon, Moon, Sun } from 'svelte-hero-icons';
	import { page } from '$app/state';
	import type { Language } from '$lib/i18n';
	import { setLanguage } from '$lib/language';
	import type { SocialLink } from '$lib/social';
	import { theme } from '$lib/stores/theme';
	import { getTranslation } from '$lib/translations';

	let { lang, links }: { lang: Language; links: SocialLink[] } = $props();

	const t = $derived(getTranslation(lang).topBar);
	const nextLang = $derived<Language>(lang === 'en' ? 'sv' : 'en');
	const nextLangName = $derived(nextLang === 'sv' ? 'Svenska' : 'English');
	const nextLangFlag = $derived(nextLang === 'sv' ? '🇸🇪' : '🇬🇧');
</script>

<Navbar
	currentPath={page.url.pathname}
	items={links.map((link) => ({ ...link, pinned: true, external: true }))}
	translucent
	contentClass="max-w-4xl px-6"
	class="no-print"
>
	<!-- A logo, so its font is fixed: the same in every theme. -->
	{#snippet brand()}<span class="font-mono text-sm font-bold">MS</span>{/snippet}
	{#snippet actions()}
		<IconButton
			title="{t.switchTo} {nextLangName}"
			size="small"
			onclick={() => setLanguage(nextLang)}
		>
			<span class="text-base">{nextLangFlag}</span>
		</IconButton>
		<!-- Both icons are rendered and CSS shows the right one: the server can't know the theme (it
		     lives in localStorage), so choosing by `theme.current` would be wrong for dark users. -->
		<IconButton title={t.toggleTheme} size="small" onclick={() => theme.toggle()}>
			<Icon src={Moon} class="size-5 dark:hidden" />
			<Icon src={Sun} class="hidden size-5 dark:block" />
		</IconButton>
		<Button href="/api/pdf?lang={lang}" variant="outlined" compact class="gap-1.5">
			<Icon src={ArrowDownTray} class="size-3.5 max-md:hidden" />
			{t.downloadPdf}
		</Button>
	{/snippet}
</Navbar>
