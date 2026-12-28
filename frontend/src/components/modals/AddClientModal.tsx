"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { usePortal } from "@/context/PortalContext";

interface AddClientModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (clientId: string) => void;
}

export function AddClientModal({
  open,
  onClose,
  onCreated,
}: AddClientModalProps) {
  const { addClient } = usePortal();
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contactEmail.trim()) {
      setError("Client name and contact email are required.");
      return;
    }
    const created = addClient({
      name: name.trim(),
      industry: industry.trim() || "Digital Brand",
      contactName: contactName.trim() || name.trim(),
      contactEmail: contactEmail.trim(),
      handle:
        handle.trim().replace(/^@/, "") ||
        name.trim().toLowerCase().replace(/\s+/g, ""),
    });
    setName("");
    setIndustry("");
    setContactName("");
    setContactEmail("");
    setHandle("");
    setError("");
    onClose();
    onCreated?.(created.id);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add New Client"
      subtitle="Create a dedicated workspace for a client's monthly campaigns."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
            {error}
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold text-[#111827]">
            Client / Brand Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Serendib Resorts"
            className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#111827]">
              Industry
            </label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g. Hospitality"
              className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827]">
              Social Handle
            </label>
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="serendibresorts"
              className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#111827]">
              Primary Contact Name
            </label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="e.g. Amaya Silva"
              className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827]">
              Contact Email *
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="amaya@serendib.lk"
              className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
            />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#E5E7EB] px-4 py-2 text-sm font-medium text-[#374151] hover:bg-[#F9FAFB]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-full bg-[#D900FF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#BF00E0] transition"
          >
            Create Client
          </button>
        </div>
      </form>
    </Modal>
  );
}
