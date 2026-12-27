<script lang="ts">
	import { IconButton } from '@msvens/mellow-ui';
	import { ChevronDown, ChevronUp } from 'svelte-hero-icons';
	import { enhance } from '$app/forms';

	let {
		action,
		id,
		isFirst,
		isLast
	}: { action: string; id: number; isFirst: boolean; isLast: boolean } = $props();

	let moving = $state(false);
</script>

<form
	method="POST"
	{action}
	class="flex flex-col gap-0.5"
	use:enhance={() => {
		moving = true;
		return async ({ update }) => {
			await update();
			moving = false;
		};
	}}
>
	<input type="hidden" name="id" value={id} />
	<IconButton
		type="submit"
		icon={ChevronUp}
		title="Move up"
		name="direction"
		value="up"
		disabled={isFirst || moving}
		size="small"
		class="size-6"
	/>
	<IconButton
		type="submit"
		icon={ChevronDown}
		title="Move down"
		name="direction"
		value="down"
		disabled={isLast || moving}
		size="small"
		class="size-6"
	/>
</form>
