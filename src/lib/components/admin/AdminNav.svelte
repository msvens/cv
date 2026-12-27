<script lang="ts">
	import { Badge } from '@msvens/mellow-ui';
	import { ChevronDown, Icon } from 'svelte-hero-icons';
	import { page } from '$app/state';

	let { attentionCount = 0 }: { attentionCount?: number } = $props();

	const items = [
		{ href: '/admin/applications', label: 'Applications' },
		{ href: '/admin/profile', label: 'Profile' },
		{ href: '/admin/sections', label: 'Sections' },
		{ href: '/admin/settings', label: 'Settings' }
	];

	const isActive = (href: string) =>
		page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
	const current = $derived(items.find((i) => isActive(i.href))?.label ?? 'Admin');

	let menuOpen = $state(false);
	let menu: HTMLElement | undefined = $state();

	const link =
		'block rounded-(--ui-radius-field) px-3 py-2 text-sm transition-colors text-fg-muted hover:bg-surface-hover hover:text-fg';
	const activeLink =
		'block rounded-(--ui-radius-field) px-3 py-2 text-sm font-medium bg-surface-hover text-fg';
	const signOutButton =
		'block w-full px-3 py-2 text-left text-sm text-fg-muted transition-colors hover:text-fg';
</script>

<svelte:window
	onclick={(e) => {
		if (menuOpen && menu && e.target instanceof Node && !menu.contains(e.target)) menuOpen = false;
	}}
	onkeydown={(e) => {
		if (e.key === 'Escape') menuOpen = false;
	}}
/>

{#snippet links(onclick?: () => void)}
	{#each items as item (item.href)}
		<a
			href={item.href}
			class={isActive(item.href) ? activeLink : link}
			aria-current={isActive(item.href) ? 'page' : undefined}
			{onclick}
			>{item.label}{#if item.href === '/admin/applications'}{@render badge()}{/if}</a
		>
	{/each}
{/snippet}

<!-- How many applications need attention (deadlines); nothing when none do. -->
{#snippet badge()}
	{#if attentionCount > 0}
		<Badge tone="error" variant="solid" label="{attentionCount} need attention" class="ml-2"
			>{attentionCount}</Badge
		>
	{/if}
{/snippet}

{#snippet signOut()}
	<form method="POST" action="/admin/signout">
		<button class={signOutButton}>Sign out</button>
	</form>
{/snippet}

<!-- Desktop: sidebar -->
<aside class="hidden w-48 shrink-0 border-r border-line py-6 pr-6 md:block">
	<nav aria-label="Admin" class="space-y-1">{@render links()}</nav>
	<div class="mt-3 border-t border-line pt-3">
		{@render signOut()}
	</div>
</aside>

<!-- Mobile: dropdown showing the current page -->
<div class="my-3 md:hidden" bind:this={menu}>
	<div
		class="overflow-hidden rounded-(--ui-radius-box) border border-(--ui-panel-border) bg-(--ui-surface-raised)"
	>
		<button
			class="flex w-full items-center justify-between px-4 py-3"
			aria-expanded={menuOpen}
			aria-controls="admin-menu"
			onclick={() => (menuOpen = !menuOpen)}
		>
			<span class="text-sm font-medium text-fg">{current}{@render badge()}</span>
			<!-- A plain string: the icon component predates Svelte 5's class arrays. -->
			<Icon
				src={ChevronDown}
				class={menuOpen
					? 'h-4 w-4 rotate-180 text-fg-muted transition-transform'
					: 'h-4 w-4 text-fg-muted transition-transform'}
			/>
		</button>
		{#if menuOpen}
			<div id="admin-menu" class="space-y-1 px-1 py-1">
				<nav aria-label="Admin (mobile)">{@render links(() => (menuOpen = false))}</nav>
				<div class="border-t border-line">{@render signOut()}</div>
			</div>
		{/if}
	</div>
</div>
