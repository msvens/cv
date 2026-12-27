import { invalidateAll } from '$app/navigation';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Language } from '$lib/i18n';
import type { SocialLink } from '$lib/social';
import { theme } from '$lib/stores/theme';
import TopBar from './TopBar.svelte';

vi.mock('$app/state', () => ({ page: { url: new URL('http://localhost/') } }));
vi.mock('$app/navigation', () => ({ invalidateAll: vi.fn(() => Promise.resolve()) }));

const links: SocialLink[] = [
	{ label: 'GitHub', href: 'https://github.com/msvens' },
	{ label: 'LinkedIn', href: 'https://linkedin.com/in/msvens' }
];

function renderTopBar(lang: Language = 'en', withLinks = links) {
	return render(TopBar, { props: { lang, links: withLinks } });
}

beforeEach(() => {
	vi.mocked(invalidateAll).mockClear();
	document.cookie = 'lang=; max-age=0; path=/';
	localStorage.clear();
	theme.init();
});

describe('TopBar', () => {
	it('links the brand home', () => {
		renderTopBar();
		expect(screen.getByRole('link', { name: 'MS' })).toHaveAttribute('href', '/');
	});

	it('opens the social links in a new tab', () => {
		renderTopBar();
		for (const { label, href } of links) {
			for (const link of screen.getAllByRole('link', { name: label })) {
				expect(link).toHaveAttribute('href', href);
				expect(link).toHaveAttribute('target', '_blank');
				expect(link).toHaveAttribute('rel', 'noopener noreferrer');
			}
		}
	});

	it('keeps the links in the bar on phones, without a menu', () => {
		renderTopBar();
		expect(screen.queryByRole('button', { name: /menu/i })).not.toBeInTheDocument();
	});

	it('renders no social links when the profile has none', () => {
		renderTopBar('en', []);
		expect(screen.queryByRole('link', { name: /github|linkedin/i })).not.toBeInTheDocument();
	});

	it('points the PDF download at the current language', () => {
		renderTopBar('sv');
		expect(screen.getByRole('link', { name: 'PDF' })).toHaveAttribute('href', '/api/pdf?lang=sv');
	});

	it('switches to Swedish from the English UI', async () => {
		const user = userEvent.setup();
		renderTopBar('en');
		await user.click(screen.getByRole('button', { name: 'Switch to Svenska' }));
		expect(document.cookie).toContain('lang=sv');
		expect(invalidateAll).toHaveBeenCalledOnce();
	});

	it('labels its controls in Swedish in the Swedish UI', () => {
		renderTopBar('sv');
		expect(screen.getByRole('button', { name: 'Byt till English' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Växla tema' })).toBeInTheDocument();
	});

	it('toggles the theme', async () => {
		const user = userEvent.setup();
		renderTopBar();
		await user.click(screen.getByRole('button', { name: 'Toggle theme' }));
		expect(theme.current).toBe('dark');
	});
});
