import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { t, useLocale } from './i18n';
import type { Preferences } from './preferences';

function prefersDarkColorScheme() {
  return (
    typeof matchMedia === 'function' &&
    matchMedia('(prefers-color-scheme: dark)').matches
  );
}

export function ThemeToggle({
  theme,
  onThemeChange,
}: {
  theme: Preferences['theme'];
  onThemeChange: (theme: Preferences['theme']) => void;
}) {
  useLocale();
  const [systemDark, setSystemDark] = useState(prefersDarkColorScheme);

  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const media = matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setSystemDark(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  const dark = theme === 'dark' || (theme === 'system' && systemDark);
  const label = t(dark ? 'Usar tema claro' : 'Usar tema oscuro');
  const Icon = dark ? Sun : Moon;

  return (
    <button
      type="button"
      className="theme-toggle"
      data-testid="theme-toggle"
      aria-label={label}
      aria-pressed={dark}
      title={label}
      onClick={() => onThemeChange(dark ? 'light' : 'dark')}
    >
      <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
      <span className="form-sr-only">{label}</span>
    </button>
  );
}
