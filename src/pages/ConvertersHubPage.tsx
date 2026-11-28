import { usePageMeta } from '../components/usePageMeta';
import { ConverterButtons } from '../features/land/components/ConverterButtons';
import { useI18n } from '../i18n/context';

export function ConvertersHubPage() {
  const { t } = useI18n();
  usePageMeta(t.land.hubMetaTitle, t.land.hubMetaDesc);
  return (
    <div className="mx-auto max-w-4xl">
      <ConverterButtons headingLevel="h1" />
    </div>
  );
}
