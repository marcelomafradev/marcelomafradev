import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('notFound');
  },
}));

vi.mock('next/font/google', () => ({
  Sora: () => ({ variable: '--font-sora', className: 'font-sora' }),
  JetBrains_Mono: () => ({
    variable: '--font-mono-numeric',
    className: 'font-mono',
  }),
}));

vi.mock('next-intl/server', () => ({
  getMessages: async () => ({}),
  getTranslations: async () => (key: string) => key,
  setRequestLocale: () => {},
}));

vi.mock('next-intl', () => ({
  hasLocale: (locales: readonly string[], locale: string) =>
    locales.includes(locale),
}));

vi.mock('@/lib/navigation', () => ({
  routing: {
    locales: ['pt-br', 'en', 'es'],
    defaultLocale: 'pt-br',
    localePrefix: 'as-needed',
  },
  Link: () => null,
  usePathname: () => '/',
}));

vi.mock('@/components/organisms', () => ({
  Navigation: () => null,
}));

vi.mock('@/providers/next-intl-provider', () => ({
  default: () => null,
}));

const { MockThemeProvider } = vi.hoisted(() => ({
  MockThemeProvider: () => null,
}));

vi.mock('@/providers/theme-provider', () => ({
  default: MockThemeProvider,
}));

vi.mock('@/components/ui/sonner', () => ({
  Toaster: () => null,
}));

vi.mock('@vercel/analytics/react', () => ({
  Analytics: () => null,
}));

import LocaleLayout from '@/app/[locale]/layout';

const findProps = (node: ReactNode, type: unknown): Record<string, unknown> | null => {
  if (!isValidElement(node)) {
    return null;
  }
  const element = node as ReactElement<{ children?: ReactNode }>;
  if (element.type === type) {
    return element.props as Record<string, unknown>;
  }
  const children = Array.isArray(element.props.children)
    ? element.props.children
    : [element.props.children];
  for (const child of children) {
    const found = findProps(child, type);
    if (found) {
      return found;
    }
  }
  return null;
};

describe('default theme', () => {
  it('starts in the light theme and still follows a choice the visitor makes', async () => {
    const tree = await LocaleLayout({
      children: null,
      params: Promise.resolve({ locale: 'pt-br' }),
    });

    const props = findProps(tree, MockThemeProvider);

    expect(props?.defaultTheme).toBe('light');
    expect(props?.enableSystem).toBe(true);
  });
});
