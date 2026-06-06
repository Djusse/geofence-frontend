"use client";

/**
 * Subscription management page.
 * Requirements: 8.1–8.8, 14.1–14.3
 */

import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/layout/Container";
import { SubscriptionManager } from "@/components/subscriptions/SubscriptionManager";
import { SubscriptionHistory } from "@/components/subscriptions/SubscriptionHistory";
import { useAppContent } from "@/hooks/useAppContent";

export default function AbonnementPage() {
  const p = useAppContent().pages.subscription;
  return (
    <Container>
      <PageHeader titre={p.title} description={p.description} className="mb-6" />
      <SubscriptionManager />
      <div className="mt-8">
        <SubscriptionHistory />
      </div>
    </Container>
  );
}
