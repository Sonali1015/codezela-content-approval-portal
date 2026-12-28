"use client";

import React, { Suspense } from "react";
import { useParams } from "next/navigation";
import { ContentEditorView } from "@/components/admin/ContentEditorView";
import { usePortal } from "@/context/PortalContext";
import { AdminShell } from "@/components/shells/AdminShell";

function AdminEditContentInner() {
  const params = useParams<{ itemId: string }>();
  const { contentItems } = usePortal();
  const item = contentItems.find((i) => i.id === params.itemId);

  if (!item) {
    return (
      <AdminShell>
        <p className="text-sm text-[#6B7280]">Content item not found.</p>
      </AdminShell>
    );
  }

  return <ContentEditorView existingItem={item} />;
}

export default function AdminEditContentPage() {
  return (
    <Suspense fallback={null}>
      <AdminEditContentInner />
    </Suspense>
  );
}
