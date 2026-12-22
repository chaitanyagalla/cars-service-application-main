import CustomerLayout from '@/components/customer-layout';
import JsonLd from '@/components/json-ld';
import { getFaqs } from '@/lib/store';
import { faqJsonLd, pageMetadata } from '@/lib/seo';
export const dynamic = 'force-dynamic';
export const metadata = pageMetadata({
  title: 'Self Drive Car Rental FAQs',
  description:
    'Answers to common questions about renting a self-drive car in Hyderabad: documents, deposits, kilometres, fuel, delivery and booking.',
  path: '/faqs',
});
export default async function FaqPage() {
  const faqs = await getFaqs();
  return (
    <CustomerLayout>
      {faqs.length > 0 && <JsonLd data={faqJsonLd(faqs)} />}
      <section className="section">
        <div className="container">
          <div className="center">
            <span className="eyebrow">FAQ</span>
            <h1 className="display page-title">
              Common <span className="text-accent">Questions</span>
            </h1>
            <p className="sub">Everything you need to know before submitting an enquiry.</p>
          </div>
          <div className="faq-list">
            {faqs.map((q, i) => (
              <details className="panel faq-item" key={q.id} open={i === 0}>
                <summary>{q.question}</summary>
                <p>{q.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
}
