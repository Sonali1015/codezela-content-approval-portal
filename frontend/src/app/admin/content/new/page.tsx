"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ContentEditorView } from "@/components/admin/ContentEditorView";

function NewContentInner() {
  const searchParams = useSearchParams();
  const campaignId = searchParams.get("campaignId") ?? undefined;
  return <ContentEditorView defaultCampaignId={campaignId} />;
}

export default function AdminNewContentPage() {
  return (
    <Suspense fallback={null}>
      <NewContentInner />
    </Suspense>
  );
}
