'use client';

import dynamic from 'next/dynamic';

const DynamicAiWidget = dynamic(
  () => import('./AiAssistantWidget').then((m) => m.AiAssistantWidget),
  { ssr: false },
);

export function AiAssistantLoader({
  label,
  welcomeMessage,
  currencySymbol,
}: {
  label: string;
  welcomeMessage: string;
  currencySymbol: string;
}) {
  return (
    <DynamicAiWidget
      label={label}
      welcomeMessage={welcomeMessage}
      currencySymbol={currencySymbol}
    />
  );
}
