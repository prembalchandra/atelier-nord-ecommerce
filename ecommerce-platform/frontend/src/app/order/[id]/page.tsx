import { getGlobalSettings, getOrderByNumber } from '@/lib/strapi';
import { OrderTrackerClient } from '@/components/checkout/OrderTrackerClient';
import { SectionRenderer } from '@/sections/SectionRenderer';

export const dynamic = 'force-dynamic';

export default async function OrderTrackingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [order, settings] = await Promise.all([getOrderByNumber(id), getGlobalSettings()]);
  const currencySymbol = settings?.currencySymbol || '$';

  return (
    <>
      <OrderTrackerClient
        orderNumber={id}
        initialOrder={order}
        currencySymbol={currencySymbol}
      />

      {settings?.trackingPageSections && settings.trackingPageSections.length > 0 ? (
        <SectionRenderer
          sections={settings.trackingPageSections}
          currencySymbol={currencySymbol}
        />
      ) : null}
    </>
  );
}
