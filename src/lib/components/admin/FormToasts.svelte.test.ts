import { toast } from '@msvens/mellow-ui';
import { render, screen } from '@testing-library/svelte';
import { flushSync } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from '$app/state';
import FormToasts from './FormToasts.svelte';

// A reactive stand-in for SvelteKit's page, so a test can "submit" again.
// form is raw, like SvelteKit's: action results are plain objects, not proxies.
vi.mock('$app/state', () => {
	class Page {
		form: unknown = $state.raw(null);
	}
	return { page: new Page() };
});

function submit(form: unknown) {
	page.form = form as typeof page.form;
	flushSync();
}

afterEach(() => {
	page.form = null;
	toast.dismiss();
});

describe('FormToasts', () => {
	it("shows an action's message once", () => {
		render(FormToasts);
		submit({ message: 'Settings saved.' });
		expect(screen.getAllByText('Settings saved.')).toHaveLength(1);
	});

	it('shows the same message again for a new submit', () => {
		render(FormToasts);
		submit({ message: 'Item saved.' });
		toast.dismiss();
		flushSync();
		expect(screen.queryByText('Item saved.')).not.toBeInTheDocument();
		submit({ message: 'Item saved.' });
		expect(screen.getByText('Item saved.')).toBeInTheDocument();
	});

	it.each([
		['no result', null],
		['field errors', { values: {}, errors: { name: ['Required'] } }],
		['an inline error', { error: 'That section no longer exists.' }]
	])('shows nothing for %s', (_, form) => {
		render(FormToasts);
		submit(form);
		expect(toast.items).toHaveLength(0);
	});

	it('leaves nothing behind for the next visit to the admin', () => {
		const { unmount } = render(FormToasts);
		submit({ message: 'Profile saved.' });
		unmount();
		expect(toast.items).toHaveLength(0);
	});
});
