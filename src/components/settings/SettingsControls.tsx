import { Moon, Sun } from 'lucide-react';
import { useI18n, useTheme } from '../../i18n/context';
import type { Lang } from '../../i18n/dictionary';

const LANGS: { code: Lang; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'ne', label: 'नेपाली' },
];

/** Language (English / Nepali) and theme (light / dark) switches. */
export function SettingsControls() {
  const { lang, setLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';

  return (
    <div className="flex items-center gap-2">
      <div role="group" aria-label={t.settings.language} className="flex rounded-lg border border-border p-0.5">
        {LANGS.map((l) => (
          <button
            key={l.code}
            type="button"
            lang={l.code}
            aria-pressed={lang === l.code}
            onClick={() => setLang(l.code)}
            className={`min-h-9 rounded-md px-2.5 text-sm font-semibold transition-colors ${
              lang === l.code ? 'bg-primary text-white' : 'text-muted hover:text-text'
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={dark ? t.settings.toLight : t.settings.toDark}
        title={dark ? t.settings.toLight : t.settings.toDark}
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:text-text"
      >
        {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      </button>
    </div>
  );
}
