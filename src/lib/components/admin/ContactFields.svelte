<script lang="ts">
	import { TextField } from '@msvens/mellow-ui';

	/** A contact's editable fields: a stored row or a failed submission both fit. */
	interface Values {
		name?: string | null;
		role?: string | null;
		email?: string | null;
		phone?: string | null;
		note?: string | null;
	}

	// The fields of a contact form (the parent supplies the <form>). `idPrefix` keeps element ids
	// unique: the application page has the details form and one form per open contact.
	let {
		values = {},
		errors = {},
		idPrefix
	}: { values?: Values; errors?: Partial<Record<string, string[]>>; idPrefix: string } = $props();
</script>

<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
	<TextField
		label="Name"
		name="name"
		id="{idPrefix}-name"
		value={values.name}
		required
		error={errors.name?.join(' ')}
	/>
	<TextField label="Role" name="role" id="{idPrefix}-role" value={values.role} />
	<TextField
		label="Email"
		name="email"
		id="{idPrefix}-email"
		type="email"
		value={values.email}
		error={errors.email?.join(' ')}
	/>
	<TextField label="Phone" name="phone" id="{idPrefix}-phone" type="tel" value={values.phone} />
</div>
<TextField label="Note" name="note" id="{idPrefix}-note" rows={2} value={values.note} />
