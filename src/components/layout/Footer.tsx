import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/context';

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p>{t.footer.rights(new Date().getFullYear())}</p>
        <nav aria-label={t.nav.footer}>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><Link className="hover:text-primary" to="/about">{t.nav.about}</Link></li>
            <li><Link className="hover:text-primary" to="/privacy">{t.nav.privacy}</Link></li>
            <li><Link className="hover:text-primary" to="/disclaimer">{t.nav.disclaimer}</Link></li>
            <li><Link className="hover:text-primary" to="/contact">{t.nav.contact}</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
