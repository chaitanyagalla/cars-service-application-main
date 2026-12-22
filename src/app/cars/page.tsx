import type { Metadata } from 'next';
import CustomerLayout from '@/components/customer-layout';
import CarFilters from '@/components/car-filters';
import { getCars } from '@/lib/store';
import { pageMetadata } from '@/lib/seo';
export const metadata: Metadata = pageMetadata({
  title: 'Self Drive Cars for Rent in Hyderabad',
  description:
    'Compare self-drive hatchbacks, sedans, MPVs and SUVs for rent in Hyderabad. See daily rates, included kilometres and deposits, then enquire on WhatsApp.',
  path: '/cars',
});
export const dynamic = 'force-dynamic';
export default async function CarsPage() {
  const cars = await getCars();
  return (
    <CustomerLayout>
      <section className="catalog-page" aria-labelledby="catalog-heading">
        <div className="container">
          <CarFilters cars={cars} />
        </div>
      </section>
    </CustomerLayout>
  );
}
