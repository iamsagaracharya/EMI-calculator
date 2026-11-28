import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../components/usePageMeta';
import { useI18n } from '../i18n/context';

function PageShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="card prose-page mx-auto max-w-3xl p-6 md:p-10">
      <h1 className="mb-4 text-2xl font-bold tracking-tight text-primary md:text-3xl">{title}</h1>
      {children}
    </article>
  );
}

export const DISCLAIMER_TEXT =
  "This calculator provides an estimate based on the loan amount, annual interest rate, and repayment period entered. It assumes a fixed annual interest rate and monthly reducing-balance repayments. Actual installment amounts, fees, insurance, rounding, and repayment terms may differ according to your lender's rules and loan agreement. This tool is for informational purposes and is not a loan offer or financial advice.";

const DISCLAIMER_TEXT_NE =
  'यो क्याल्कुलेटरले तपाईंले लेखेको कर्जा रकम, वार्षिक ब्याजदर र भुक्तानी अवधिको आधारमा अनुमान मात्र दिन्छ। यसले स्थिर वार्षिक ब्याजदर र घट्दो साँवामा मासिक किस्ता मान्छ। वास्तविक किस्ता रकम, शुल्क, बीमा, राउन्डिङ र भुक्तानीका सर्तहरू तपाईंको बैंक वा वित्तीय संस्थाको नियम र कर्जा सम्झौता अनुसार फरक हुन सक्छन्। यो जानकारीका लागि मात्र हो; कर्जा प्रस्ताव वा वित्तीय सल्लाह होइन।';

export function AboutPage() {
  const { lang } = useI18n();
  const ne = lang === 'ne';
  usePageMeta(
    ne ? 'हाम्रो बारेमा | EMI Nepal' : 'About | EMI Nepal',
    ne
      ? 'EMI Nepal — नेपाली ऋणीहरूका लागि निःशुल्क र गोपनीय EMI क्याल्कुलेटर।'
      : 'About EMI Nepal, a free and private loan EMI calculator for Nepali borrowers.',
  );

  if (ne) {
    return (
      <PageShell title="EMI Nepal को बारेमा">
        <p>
          EMI Nepal नेपालका मानिसहरूका लागि निःशुल्क र सजिलो कर्जा क्याल्कुलेटर हो। यसले तपाईंको मासिक किस्ता (EMI), कुल ब्याज र कुल भुक्तानी
          अनुमान गर्न मद्दत गर्छ — र कर्जाको पूरा अवधिमा हरेक किस्तामा कति साँवा र कति ब्याज जान्छ भन्ने देखाउँछ। साथै रोपनी, आना, बिघा, कठ्ठा
          जस्ता जग्गाका एकाइ रूपान्तरण पनि गर्न सकिन्छ।
        </p>
        <h2>कसका लागि</h2>
        <ul>
          <li>घर र अपार्टमेन्ट किन्नेहरू</li>
          <li>गाडी, मोटरसाइकल र ईभी किन्नेहरू</li>
          <li>व्यक्तिगत, व्यवसाय र शिक्षा कर्जा लिनेहरू</li>
          <li>कर्जा प्रस्ताव तुलना गर्ने वा कर्जा कसरी काम गर्छ बुझ्न चाहने जो कोही</li>
        </ul>
        <h2>EMI कसरी निकालिन्छ</h2>
        <p>स्थिर वार्षिक ब्याजदर र मासिक किस्ताका लागि घट्दो साँवा (reducing-balance) को मानक सूत्र प्रयोग गरिन्छ:</p>
        <p className="rounded-lg bg-bg p-4 font-mono text-sm">EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1)</p>
        <p>
          यहाँ <strong>P</strong> कर्जा रकम, <strong>r</strong> मासिक ब्याजदर (वार्षिक दर ÷ 12 ÷ 100) र <strong>n</strong> मासिक किस्ताको सङ्ख्या
          हो। 0% ब्याजमा EMI = P ÷ n।
        </p>
        <p>
          रकम पैसासम्म राउन्ड गरिन्छ। हरेक महिनाको ब्याज पैसासम्म राउन्ड हुन्छ र अन्तिम किस्ता मिलाएर बाँकी रकम ठीक शून्य बनाइन्छ, त्यसैले कुल
          रकम र तालिका सधैं मिल्छन्।
        </p>
        <h2>गोपनीयता पहिलो</h2>
        <p>
          साइन-अप चाहिँदैन, व्यक्तिगत विवरण चाहिँदैन। सबै हिसाब तपाईंकै ब्राउजरमा हुन्छ र तपाईंको विवरण कुनै सर्भरमा पठाइँदैन। हाम्रो{' '}
          <Link to="/privacy">गोपनीयता नीति</Link> हेर्नुहोस्।
        </p>
        <h2>कुनै बैंकसँग सम्बद्ध छैन</h2>
        <p>
          EMI Nepal स्वतन्त्र छ र कुनै बैंक वा वित्तीय संस्थाको प्रतिनिधित्व गर्दैन। <Link to="/disclaimer">अस्वीकरण</Link> पढ्नुहोस्।
        </p>
      </PageShell>
    );
  }

  return (
    <PageShell title="About EMI Nepal">
      <p>
        EMI Nepal is a free, simple loan calculator for people in Nepal. It helps you estimate your monthly installment
        (EMI), total interest and total repayment — and see exactly how each payment is split between principal and
        interest over the life of the loan. You can also convert Nepali land units such as Ropani, Aana, Bigha and Kattha.
      </p>
      <h2>Who it's for</h2>
      <ul>
        <li>Home and apartment buyers</li>
        <li>Car, motorcycle and EV buyers</li>
        <li>Personal, business and education borrowers</li>
        <li>Anyone comparing loan offers or learning how loans work</li>
      </ul>
      <h2>How the EMI is calculated</h2>
      <p>We use the standard reducing-balance formula for a fixed annual rate with monthly payments:</p>
      <p className="rounded-lg bg-bg p-4 font-mono text-sm">EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1)</p>
      <p>
        where <strong>P</strong> is the loan amount, <strong>r</strong> is the monthly rate (annual rate ÷ 12 ÷ 100) and{' '}
        <strong>n</strong> is the number of monthly installments. At 0% interest, EMI = P ÷ n.
      </p>
      <p>
        Amounts are rounded to the paisa. Each month's interest is rounded to the paisa and the final installment is
        adjusted so the balance ends at exactly zero, which is why totals reconcile with the schedule.
      </p>
      <h2>Privacy first</h2>
      <p>
        No sign-up, no personal details. All calculations run in your browser and your inputs are never sent to a server.
        See our <Link to="/privacy">privacy policy</Link>.
      </p>
      <h2>Not affiliated with any bank</h2>
      <p>
        EMI Nepal is independent and does not represent any bank or financial institution. Read the{' '}
        <Link to="/disclaimer">disclaimer</Link>.
      </p>
    </PageShell>
  );
}

export function PrivacyPage() {
  const { lang } = useI18n();
  const ne = lang === 'ne';
  usePageMeta(
    ne ? 'गोपनीयता नीति | EMI Nepal' : 'Privacy Policy | EMI Nepal',
    ne
      ? 'EMI Nepal गोपनीयता नीति: हिसाब तपाईंकै ब्राउजरमा हुन्छ र कुनै व्यक्तिगत विवरण सङ्कलन गरिँदैन।'
      : 'EMI Nepal privacy policy: calculations happen in your browser and no personal data is collected.',
  );

  if (ne) {
    return (
      <PageShell title="गोपनीयता नीति">
        <p className="text-sm text-muted">अन्तिम अद्यावधिक: 28 नोभेम्बर 2026</p>
        <h2>सारांश</h2>
        <ul>
          <li>खाता वा लगइन चाहिँदैन।</li>
          <li>हामी तपाईंको नाम, फोन नम्बर, बैंक खाता वा परिचयपत्र माग्दैनौं।</li>
          <li>सबै कर्जा र जग्गाको हिसाब तपाईंकै ब्राउजरमा हुन्छ।</li>
          <li>तपाईंको कर्जा रकम, ब्याजदर र अवधि कुनै सर्भरमा पठाइँदैन।</li>
        </ul>
        <h2>तपाईंको उपकरणमा राखिने डाटा</h2>
        <p>
          तपाईंले छान्नुभएको भाषा (English वा नेपाली) र थिम (लाइट वा डार्क) मात्र तपाईंकै ब्राउजरको local storage मा राखिन्छ, ताकि अर्को पटक
          पनि उही देखियोस्। तपाईंको हिसाब सेभ गरिँदैन। ब्राउजर डाटा मेटाएर यी सेटिङ जुनसुकै बेला हटाउन सकिन्छ।
        </p>
        <h2>कपी र शेयर</h2>
        <p>कपी वा शेयर थिच्दा सारांश तपाईंको क्लिपबोर्ड वा उपकरणको शेयर मेनुमा जान्छ। त्यसपछि कहाँ पठाउने तपाईंको निर्णय हो।</p>
        <h2>एनालिटिक्स</h2>
        <p>हामी हाल कुनै एनालिटिक्स वा विज्ञापन ट्र्याकर प्रयोग गर्दैनौं। भविष्यमा थपिएमा, लागू गर्नुअघि यो पृष्ठ अद्यावधिक गरिनेछ।</p>
        <h2>होस्टिङ</h2>
        <p>
          हाम्रो होस्टिङ प्रदायकले सुरक्षा र भरपर्दोपनका लागि सामान्य सर्भर लग (जस्तै IP ठेगाना र ब्राउजरको प्रकार) राख्न सक्छ। यी लगमा तपाईंको
          कर्जा विवरण हुँदैन।
        </p>
        <h2>सम्पर्क</h2>
        <p>
          प्रश्न भए <Link to="/contact">सम्पर्क पृष्ठ</Link> हेर्नुहोस्।
        </p>
      </PageShell>
    );
  }

  return (
    <PageShell title="Privacy policy">
      <p className="text-sm text-muted">Last updated: 28 November 2026</p>
      <h2>Summary</h2>
      <ul>
        <li>No account or login is required.</li>
        <li>We do not ask for your name, phone number, bank account or identity documents.</li>
        <li>All loan and land calculations happen locally in your browser.</li>
        <li>Your loan amounts, rates and terms are not sent to any server.</li>
      </ul>
      <h2>Data stored on your device</h2>
      <p>
        Only your chosen language (English or Nepali) and theme (light or dark) are saved, in your browser's local
        storage, so they stay the same next time. Your calculations are not saved. You can remove these settings at any
        time by clearing your browser data.
      </p>
      <h2>Sharing and copying</h2>
      <p>
        When you use Copy or Share, the summary text is placed on your clipboard or handed to your device's share menu.
        Where it goes after that is up to you.
      </p>
      <h2>Analytics</h2>
      <p>
        We currently do not use analytics or advertising trackers. If we add aggregate, privacy-respecting analytics in
        future, this page will be updated before it is enabled.
      </p>
      <h2>Hosting</h2>
      <p>
        Our hosting provider may keep standard server logs (such as IP address and browser type) for security and
        reliability. These logs do not contain your loan inputs.
      </p>
      <h2>Contact</h2>
      <p>
        Questions? See the <Link to="/contact">contact page</Link>.
      </p>
    </PageShell>
  );
}

export function DisclaimerPage() {
  const { lang } = useI18n();
  const ne = lang === 'ne';
  usePageMeta(
    ne ? 'अस्वीकरण | EMI Nepal' : 'Disclaimer | EMI Nepal',
    ne ? 'EMI Nepal क्याल्कुलेटरको वित्तीय र हिसाब सम्बन्धी अस्वीकरण।' : 'Financial and calculation disclaimer for the EMI Nepal loan calculator.',
  );

  if (ne) {
    return (
      <PageShell title="अस्वीकरण">
        <p className="rounded-lg border border-border bg-bg p-4">{DISCLAIMER_TEXT_NE}</p>
        <h2>क्याल्कुलेटरले के मान्छ</h2>
        <ul>
          <li>पूरा अवधिभर स्थिर वार्षिक ब्याजदर।</li>
          <li>घट्दो साँवामा बराबर मासिक किस्ता।</li>
          <li>ब्याज मासिक रूपमा वार्षिक दर ÷ 12 अनुसार।</li>
          <li>सेवा शुल्क, प्रशोधन शुल्क, बीमा, अग्रिम भुक्तानी वा ढिला भुक्तानी जरिवाना समावेश छैन।</li>
        </ul>
        <h2>तपाईंको बैंकको रकम किन फरक हुन सक्छ</h2>
        <ul>
          <li>नेपालमा धेरै कर्जा परिवर्तनशील ब्याजदर (आधार दर + प्रिमियम) मा हुन्छन्, जुन समयसँगै बदलिन्छ।</li>
          <li>बैंकले दैनिक ब्याज, फरक दिन गणना विधि वा फरक राउन्डिङ प्रयोग गर्न सक्छ।</li>
          <li>किस्तामा शुल्क, बीमा प्रिमियम र अन्य शुल्क थपिन सक्छ।</li>
          <li>केही संस्थाले फ्ल्याट ब्याजदर प्रयोग गर्छन्, जुन यहाँ देखाइएको घट्दो साँवा विधिभन्दा महँगो हुन्छ।</li>
        </ul>
        <h2>जग्गा रूपान्तरण</h2>
        <p>जग्गाका एकाइ नेपालको मानक नापी मान अनुसार रूपान्तरण गरिन्छ। कानुनी वा कारोबारका लागि सधैं आफ्नो लालपुर्जा वा मालपोत/नापी कार्यालयमा पुष्टि गर्नुहोस्।</p>
        <h2>ब्याजदर वा समर्थन होइन</h2>
        <p>
          EMI Nepal ले कुनै बैंकको ब्याजदर प्रकाशित गर्दैन र कुनै बैंक वा वित्तीय संस्थासँग सम्बद्ध वा समर्थित छैन। कर्जा लिनुअघि सधैं आफ्नो बैंकसँग
          सर्त पुष्टि गर्नुहोस् र कर्जा सम्झौता पढ्नुहोस्।
        </p>
      </PageShell>
    );
  }

  return (
    <PageShell title="Disclaimer">
      <p className="rounded-lg border border-border bg-bg p-4">{DISCLAIMER_TEXT}</p>
      <h2>What the calculator assumes</h2>
      <ul>
        <li>A fixed annual interest rate for the full term.</li>
        <li>Equal monthly installments on a reducing-balance basis.</li>
        <li>Interest calculated monthly as annual rate ÷ 12.</li>
        <li>No processing fees, service charges, insurance, prepayment or late-payment penalties.</li>
      </ul>
      <h2>Why your bank's figure may differ</h2>
      <ul>
        <li>Many loans in Nepal use floating rates (base rate plus a premium) that change over time.</li>
        <li>Lenders may calculate interest daily, use a different day-count convention, or round differently.</li>
        <li>Fees, insurance premiums and other charges may be added to your installment.</li>
        <li>Some lenders use flat-rate interest, which costs more than the reducing-balance method shown here.</li>
      </ul>
      <h2>Land conversions</h2>
      <p>
        Land units are converted using standard Nepal survey values. For legal or property transactions, always verify
        with your Lalpurja or the Malpot / Napi office.
      </p>
      <h2>No rates or endorsements</h2>
      <p>
        EMI Nepal does not publish lender interest rates and is not affiliated with or endorsed by any bank or financial
        institution. Always confirm terms with your lender and read your loan agreement before borrowing.
      </p>
    </PageShell>
  );
}

export function ContactPage() {
  const { lang } = useI18n();
  const ne = lang === 'ne';
  usePageMeta(ne ? 'सम्पर्क | EMI Nepal' : 'Contact | EMI Nepal', ne ? 'EMI Nepal लाई सुझाव वा समस्या पठाउनुहोस्।' : 'Send feedback or report an issue with EMI Nepal.');

  if (ne) {
    return (
      <PageShell title="सम्पर्क र सुझाव">
        <p>कुनै गल्ती, गलत देखिएको हिसाब वा नयाँ सुविधाको विचार छ? हामीलाई जानकारी दिनुहोस्।</p>
        <h2>इमेल</h2>
        <p>
          <a href="mailto:hello@example.com">hello@example.com</a>
        </p>
        <h2>हिसाब सम्बन्धी समस्या पठाउँदा</h2>
        <p>
          कृपया कर्जा रकम, वार्षिक ब्याजदर, अवधि र तपाईंले अपेक्षा गरेको रकम (जस्तै बैंकको विवरणबाट) समावेश गर्नुहोस्। खाता नम्बर वा व्यक्तिगत
          कागजात नपठाउनुहोस्।
        </p>
      </PageShell>
    );
  }

  return (
    <PageShell title="Contact & feedback">
      <p>Found a bug, a calculation that looks wrong, or have an idea for a feature? We'd love to hear from you.</p>
      <h2>Email</h2>
      <p>
        {/* TODO: replace with your project's public contact address before launch. */}
        <a href="mailto:hello@example.com">hello@example.com</a>
      </p>
      <h2>When reporting a calculation issue</h2>
      <p>
        Please include the loan amount, annual interest rate, tenure, and the figure you expected (for example, from your
        bank's statement). Do not send account numbers or personal documents.
      </p>
    </PageShell>
  );
}

export function NotFoundPage() {
  const { t } = useI18n();
  usePageMeta(t.notFound.metaTitle);
  return (
    <PageShell title={t.notFound.title}>
      <p>{t.notFound.body}</p>
      <p>
        <Link to="/">{t.notFound.link}</Link>
      </p>
    </PageShell>
  );
}
