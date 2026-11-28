import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, Check, Ruler, type LucideIcon } from 'lucide-react';
import { usePageMeta } from '../components/usePageMeta';
import { useI18n } from '../i18n/context';

export function HomePage() {
  const { t } = useI18n();
  usePageMeta(t.home.metaTitle, t.home.metaDesc);

  const tools: { to: string; icon: LucideIcon; copy: typeof t.home.emi }[] = [
    { to: '/emi', icon: Calculator, copy: t.home.emi },
    { to: '/converters', icon: Ruler, copy: t.home.land },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 text-center md:mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-primary md:text-4xl">{t.common.appName}</h1>
        <p className="mt-2 text-muted md:text-lg">{t.common.tagline}</p>
      </div>

      <ul className="grid gap-6 md:grid-cols-2">
        {tools.map(({ to, icon: Icon, copy }) => (
          <li key={to}>
            <Link to={to} className="group card flex h-full flex-col p-6 transition-colors hover:border-primary md:p-8">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white">
                <Icon size={28} aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-2xl font-bold text-primary">{copy.title}</h2>
              <p className="mt-1 text-muted">{copy.tagline}</p>

              <ul className="mt-5 flex-1 space-y-2.5">
                {copy.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-text">
                    <Check size={18} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>

              <span className="btn-primary mt-7 w-full text-base group-hover:bg-primary-hover">
                {copy.cta}
                <ArrowRight size={18} aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
