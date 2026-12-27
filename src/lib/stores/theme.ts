import { createTheme } from '@msvens/mellow-ui';

/**
 * Light/dark theme: a stored choice wins, otherwise light. The OS setting is not followed. The
 * pre-paint script in `app.html` must agree. The root layout calls `theme.init()` on mount.
 */
export const theme = createTheme({ default: 'light' });
