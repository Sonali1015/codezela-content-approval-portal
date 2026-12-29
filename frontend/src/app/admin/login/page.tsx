"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { CodezelaLogo } from "@/components/ui/CodezelaLogo";
import { Modal } from "@/components/ui/Modal";
import { usePortal } from "@/context/PortalContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { signInAdmin } = usePortal();
  const [email, setEmail] = useState("Sonalijayakodi2000@gmail.com");
  const [password, setPassword] = useState("Admin@12345");
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please enter both email address and password.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await signInAdmin(email.trim(), password);
      router.push("/admin/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please check your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="portal-auth-bg min-h-screen w-full flex flex-col lg:flex-row items-stretch justify-between p-4 sm:p-6 lg:p-8 gap-8 lg:gap-10">
      {/* Left Hero Column */}
      <div className="flex flex-col justify-between w-full lg:w-[48%] px-2 py-4 lg:px-6 lg:py-8">
        <div>
          <CodezelaLogo size="lg" />
        </div>

        <div className="my-10 lg:my-0">
          <h1 className="text-5xl sm:text-6xl lg:text-[72px] xl:text-[80px] font-extrabold tracking-tight text-white leading-[1.05]">
            Less chasing.
            <br />
            More <span className="text-[#D900FF]">creating.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base sm:text-lg lg:text-xl text-[#D1C4DF] leading-relaxed">
            Beautifully simple content reviews, precise feedback and confident
            client approvals - all in one shared space.
          </p>
        </div>

        <div className="hidden lg:block text-sm text-white/50">
          Codezela Technologies (Pvt) Ltd • Internal Team Portal
        </div>
      </div>

      {/* Right Sign-in Card */}
      <div className="w-full lg:w-[52%] rounded-3xl bg-white p-8 sm:p-12 lg:p-16 shadow-2xl flex flex-col justify-center">
        <div className="w-full max-w-lg mx-auto">
          <p className="text-sm font-bold uppercase tracking-wider text-[#C800F5]">
            Welcome Back
          </p>
          <h2 className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827]">
            Sign in to your workspace
          </h2>
          <p className="mt-2 text-base text-[#6B7280]">
            Your campaigns, clients and approvals are waiting for you.
          </p>

          <form onSubmit={handleSubmit} className="mt-9 space-y-6">
            {error && (
              <div className="rounded-xl bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B91C1C]">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-bold text-[#111827]"
              >
                Email Address
              </label>
              <div className="relative mt-2.5">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@codezela.com"
                  className="w-full rounded-full border border-[#E5E7EB] bg-white py-3.5 pl-11 pr-5 text-base text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetSent(false);
                    setForgotOpen(true);
                  }}
                  className="text-sm font-semibold text-[#C800F5] hover:underline"
                >
                  Forget Password?
                </button>
              </div>
              <div className="relative mt-2.5">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-full border border-[#E5E7EB] bg-white py-3.5 pl-11 pr-5 text-base text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
                />
              </div>
            </div>

            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={keepSignedIn}
                onChange={(e) => setKeepSignedIn(e.target.checked)}
                className="h-4 w-4 rounded accent-[#D900FF]"
              />
              <span className="text-sm font-medium text-[#4B5563]">
                Keep me signed in
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#D900FF] py-4 text-base font-semibold text-white shadow-md hover:bg-[#BF00E0] disabled:opacity-60 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D900FF] focus-visible:ring-offset-2"
            >
              {submitting
                ? "Signing in..."
                : "Sign In To Codezela Content Portal"}
            </button>
          </form>
        </div>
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
