"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { CodezelaLogo } from "@/components/ui/CodezelaLogo";
import { Modal } from "@/components/ui/Modal";
import { usePortal } from "@/context/PortalContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { signInAdmin } = usePortal();
  const [email, setEmail] = useState("Sonalijayakodi2000@gmail.com");
  const [password, setPassword] = useState("********");
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please enter both email address and password.");
      return;
    }
    signInAdmin(email.trim());
    router.push("/admin/dashboard");
  };

  return (
    <div className="portal-auth-bg min-h-screen w-full flex flex-col lg:flex-row items-center justify-between px-6 py-10 lg:px-14 lg:py-10 gap-10">
      {/* Left Hero Column */}
      <div className="flex flex-col justify-between w-full lg:w-[46%] lg:min-h-[82vh]">
        <div>
          <CodezelaLogo />
        </div>

        <div className="my-10 lg:my-0">
          <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-white leading-[1.08]">
            Less chasing.
            <br />
            More <span className="text-[#D900FF]">creating.</span>
          </h1>
          <p className="mt-5 max-w-md text-sm sm:text-base text-[#D1C4DF] leading-relaxed">
            Beautifully simple content reviews, precise feedback and confident
            client approvals - all in one shared space.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-xs text-[#D1C4DF]">
            <span className="opacity-75">Quick Demo Links:</span>
            <Link
              href="/review/baurs-jan-2027"
              className="rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 font-medium text-white hover:bg-white/15 transition"
            >
              Client Review Link (Baurs Travels)
            </Link>
            <Link
              href="/review/revoked-demo"
              className="rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 font-medium text-white/80 hover:bg-white/15 transition"
            >
              Revoked Link State
            </Link>
          </div>
        </div>

        <div className="hidden lg:block text-xs text-white/40">
          Codezela Technologies (Pvt) Ltd • Internal Team Portal
        </div>
      </div>

      {/* Right Sign-in Card */}
      <div className="w-full max-w-[500px] rounded-3xl bg-white p-8 sm:p-12 shadow-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-[#C800F5]">
          Welcome Back
        </p>
        <h2 className="mt-2 text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#111827]">
          Sign in to your workspace
        </h2>
        <p className="mt-1.5 text-sm text-[#6B7280]">
          Your campaigns, clients and approvals are waiting for you.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {error && (
            <div className="rounded-xl bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-bold text-[#111827]"
            >
              Email Address
            </label>
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@codezela.com"
                className="w-full rounded-full border border-[#E5E7EB] bg-white py-3 pl-10 pr-4 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-[#111827]"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetSent(false);
                  setForgotOpen(true);
                }}
                className="text-xs font-semibold text-[#C800F5] hover:underline"
              >
                Forget Password?
              </button>
            </div>
            <div className="relative mt-2">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-full border border-[#E5E7EB] bg-white py-3 pl-10 pr-4 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={keepSignedIn}
              onChange={(e) => setKeepSignedIn(e.target.checked)}
              className="h-4 w-4 rounded accent-[#D900FF]"
            />
            <span className="text-xs font-medium text-[#4B5563]">
              Keep me signed in
            </span>
          </label>

          <button
            type="submit"
            className="w-full rounded-full bg-[#D900FF] py-3.5 text-sm font-semibold text-white shadow-md hover:bg-[#BF00E0] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D900FF] focus-visible:ring-offset-2"
          >
            Sign In To Codezela Content Portal
          </button>
        </form>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Team Password"
        subtitle="Enter your Codezela work email to receive a password reset link."
      >
        {resetSent ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#F3E8FF] p-4 text-sm text-[#6B21A8]">
              Password reset instructions have been sent to{" "}
              <span className="font-semibold">{email}</span>.
            </div>
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="w-full rounded-full bg-[#111827] py-2.5 text-sm font-semibold text-white"
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="rounded-full border border-[#E5E7EB] px-4 py-2 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setResetSent(true)}
                className="rounded-full bg-[#D900FF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#BF00E0]"
              >
                Send Reset Link
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
