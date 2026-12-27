import { render, screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import DeleteButton from './DeleteButton.svelte';
import ItemFields from './ItemFields.svelte';
import ReorderButtons from './ReorderButtons.svelte';

// Progressive enhancement is SvelteKit's runtime; these tests check the plain forms underneath.
vi.mock('$app/forms', () => ({ enhance: () => ({ destroy() {} }) }));

describe('DeleteButton', () => {
	const props = { action: '?/delete', id: 7, confirmText: 'Delete “Experience” and its 8 items?' };

	it('submits nothing until confirmed in the dialog, and says what goes with it (#21)', async () => {
		const user = userEvent.setup();
		const { container } = render(DeleteButton, { props });
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(container.querySelector('form')).toBeNull();

		await user.click(screen.getByRole('button', { name: 'Delete' }));
		const dialog = screen.getByRole('dialog', { name: 'Delete?' });
		expect(dialog).toHaveTextContent(props.confirmText);
		const form = dialog.querySelector('form')!;
		expect(form).toHaveAttribute('action', '?/delete');
		expect(form).toHaveAttribute('method', 'POST');
		expect(new FormData(form).get('id')).toBe('7');
		// The button sits outside the form, tied to it by id.
		const confirm = within(dialog).getByRole<HTMLButtonElement>('button', { name: 'Delete' });
		expect(confirm.type).toBe('submit');
		expect(confirm.form).toBe(form);
	});

	it('closes on Cancel', async () => {
		const user = userEvent.setup();
		render(DeleteButton, { props });
		await user.click(screen.getByRole('button', { name: 'Delete' }));
		await user.click(screen.getByRole('button', { name: 'Cancel' }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it('names the trigger by its label and leaves out the id on a detail page', async () => {
		const user = userEvent.setup();
		render(DeleteButton, {
			props: { action: '?/delete', confirmText: 'Delete it?', label: 'Delete application' }
		});
		await user.click(screen.getByRole('button', { name: 'Delete application' }));
		const form = screen.getByRole('dialog', { name: 'Delete application?' }).querySelector('form')!;
		expect(new FormData(form).has('id')).toBe(false);
	});
});

describe('ReorderButtons', () => {
	it('posts the direction for the row', () => {
		const { container } = render(ReorderButtons, {
			props: { action: '?/move', id: 3, isFirst: false, isLast: false }
		});
		expect(container.querySelector('form')).toHaveAttribute('action', '?/move');
		expect(container.querySelector('input[name="id"]')).toHaveValue('3');
		const form = container.querySelector('form')!;
		for (const [name, direction] of [
			['Move up', 'up'],
			['Move down', 'down']
		]) {
			const button = screen.getByRole<HTMLButtonElement>('button', { name });
			expect(button.type).toBe('submit');
			expect(new FormData(form, button).get('direction')).toBe(direction);
		}
	});

	it('disables the moves that would go past the ends', () => {
		render(ReorderButtons, { props: { action: '?/move', id: 3, isFirst: true, isLast: true } });
		expect(screen.getByRole('button', { name: 'Move up' })).toBeDisabled();
		expect(screen.getByRole('button', { name: 'Move down' })).toBeDisabled();
	});
});

describe('ItemFields', () => {
	it('shows only the titles for a chip section', () => {
		const { container } = render(ItemFields, { props: { chips: true } });
		const names = [...container.querySelectorAll('[name]')].map((el) => el.getAttribute('name'));
		expect(names).toEqual(['titleEn', 'titleSv']);
	});

	it('shows every field for an entry, filled from the item', () => {
		const { container } = render(ItemFields, {
			props: { chips: false, values: { titleEn: 'Spotify', startDate: '2018-01-01', link: null } }
		});
		const names = [...container.querySelectorAll('[name]')].map((el) => el.getAttribute('name'));
		expect(names).toEqual([
			'titleEn',
			'titleSv',
			'subtitleEn',
			'subtitleSv',
			'startDate',
			'endDate',
			'link',
			'descriptionEn',
			'descriptionSv'
		]);
		expect(container.querySelector('[name="titleEn"]')).toHaveValue('Spotify');
		expect(container.querySelector('[name="startDate"]')).toHaveValue('2018-01-01');
	});

	it('keeps element ids unique per form', () => {
		const { container } = render(ItemFields, { props: { chips: false, idPrefix: 'item-4' } });
		expect(container.querySelector('#item-4-titleEn')).not.toBeNull();
		expect(container.querySelector('#titleEn')).toBeNull();
	});
});
