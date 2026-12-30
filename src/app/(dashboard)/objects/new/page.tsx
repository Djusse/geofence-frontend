"use client";

import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { ObjectSetupWizard } from "@/components/objects/ObjectSetupWizard";
import { LimitEnforcementBanner } from "@/components/subscriptions/LimitEnforcementBanner";
import { useSubscription } from "@/hooks/useSubscription";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { useAppContent } from "@/hooks/useAppContent";

export default function NewObjectPage() {
  const p = useAppContent().pages.objectsCreate;
  const { verifier } = useSubscription();
  const limiteObjets = verifier("objets");
  const [objetCree, setObjetCree] = useState(false);

  if (!limiteObjets.autorise && !objetCree) {
    return (
      <Container>
        <PageHeader titre={p.title} description={p.limitReached} className="mb-6" />
        <LimitEnforcementBanner resultat={limiteObjets} />
        <Link href="/objects">
          <Button variant="outline" size="sm" className="mt-4 gap-1.5">
            <ChevronLeft className="size-4" />
            {p.backToList}
          </Button>
        </Link>
      </Container>
    );
  }

  return (
    <Container>
      <ObjectSetupWizard onCreated={() => setObjetCree(true)} />
    </Container>
  );
}
