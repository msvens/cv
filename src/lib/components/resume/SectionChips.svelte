<script lang="ts">
	import { Badge } from '@msvens/mellow-ui';

	let { chips }: { chips: string[] } = $props();
</script>

<div class="flex flex-wrap gap-2">
	{#each chips as chip, i (i)}
		<Badge variant="outlined" class="px-3 py-1 text-sm font-normal">{chip}</Badge>
	{/each}
</div>
