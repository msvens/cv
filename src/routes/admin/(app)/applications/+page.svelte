<script lang="ts">
	import { Button, Card, Notice, TextField } from '@msvens/mellow-ui';
	import { enhance } from '$app/forms';
	import { attentionLabel, statusLabel } from '$lib/applications';
	import PageHeader from '$lib/components/admin/PageHeader.svelte';
	import SubmitButton from '$lib/components/admin/SubmitButton.svelte';
	import { formatIsoDay } from '$lib/dates';
	import type { ApplicationData } from '$lib/types';

	let { data, form } = $props();

	// A failed create comes back with the submitted values: keep the form open with them.
	const failed = $derived(form && 'values' in form && form.values ? form.values : null);
	const errors: Partial<Record<string, string[]>> = $derived(
		(form && 'errors' in form && form.errors) || {}
	);
	let showNew = $state(false);
	let pending = $state(false);

	const empty = $derived(data.active.length === 0 && data.closed.length === 0);
	const attentionById = $derived(new Map(data.attention.map((a) => [a.application.id, a])));
	const tag = {
		overdue: 'text-danger-text',
		soon: 'text-warning-text'
	};
	const heading = 'mb-2 text-sm font-medium text-fg-muted uppercase';
</script>

<PageHeader title="Applications" />

{#snippet list(applications: ApplicationData[])}
	<ul class="space-y-2">
		{#each applications as a (a.id)}
			{@const due = attentionById.get(a.id)}
			<Card as="li">
				<a href="/admin/applications/{a.id}" class="font-medium text-fg hover:underline"
					>{a.company} · {a.role}</a
				>
				<div class="mt-1 text-xs text-fg-muted">
					{#if due}<span class="{tag[due.kind]} font-medium">{attentionLabel(due)}</span> ·
					{/if}{statusLabel(a.status)}{a.deadline
						? ` · deadline ${formatIsoDay(a.deadline)}`
						: ''}{a.appliedOn ? ` · applied ${formatIsoDay(a.appliedOn)}` : ''}
				</div>
			</Card>
		{/each}
	</ul>
{/snippet}

<div class="space-y-6">
	{#if empty}
		<p class="text-sm text-fg-muted">
			No applications yet. Add the first one with “New application” below.
		</p>
	{/if}

	{#if data.attention.length}
		<Notice tone="warning" role="region" aria-labelledby="attention-heading">
			<h2 id="attention-heading" class="mb-2 font-medium text-fg">Needs attention</h2>
			<ul class="space-y-1 text-sm">
				{#each data.attention as due (due.application.id)}
					<li>
						<a href="/admin/applications/{due.application.id}" class="hover:underline"
							>{due.application.company} · {due.application.role}</a
						>
						— <span class="{tag[due.kind]} font-medium">{attentionLabel(due)}</span>
					</li>
				{/each}
			</ul>
		</Notice>
	{/if}

	{#if data.active.length}
		<section>
			<h2 class={heading}>Active</h2>
			{@render list(data.active)}
		</section>
	{/if}

	{#if showNew || failed}
		<Card class="max-w-xl">
			<form
				method="POST"
				action="?/create"
				class="space-y-4"
				use:enhance={() => {
					pending = true;
					return async ({ update }) => {
						await update();
						pending = false;
					};
				}}
			>
				<h2 class="font-medium text-fg">New application</h2>
				{#if failed}
					<Notice tone="error" live>Please fix the fields marked below.</Notice>
				{/if}
				<TextField
					label="Company"
					name="company"
					value={failed?.company}
					required
					error={errors.company?.join(' ')}
				/>
				<TextField
					label="Role"
					name="role"
					value={failed?.role}
					required
					error={errors.role?.join(' ')}
				/>
				<div class="flex gap-2">
					<SubmitButton {pending} label="Create" />
					<Button variant="text" onclick={() => (showNew = false)}>Cancel</Button>
				</div>
			</form>
		</Card>
	{:else}
		<Button variant="outlined" onclick={() => (showNew = true)}>+ New application</Button>
	{/if}

	{#if data.closed.length}
		<section>
			<h2 class={heading}>Closed</h2>
			{@render list(data.closed)}
		</section>
	{/if}
</div>
