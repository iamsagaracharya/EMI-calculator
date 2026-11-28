import { usePageMeta } from '../components/usePageMeta';
import { ConverterButtons } from '../features/land/components/ConverterButtons';

export function ConvertersHubPage() {
  usePageMeta(
    'Land Measurement Converter Nepal | Ropani, Aana, Bigha, Kattha | EMI Nepal',
    'Convert Nepali land units: Ropani, Aana, Paisa, Daam, Bigha, Kattha, Dhur, square feet and square meters.',
  );
  return (
    <div className="mx-auto max-w-4xl">
      <ConverterButtons headingLevel="h1" />
    </div>
  );
}
