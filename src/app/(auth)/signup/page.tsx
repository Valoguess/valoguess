"use client";

import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ArrowRight, CheckCircle2, Users } from "lucide-react";

import { signIn, googleSignIn, useSession } from "@/lib/auth-client";
import { getSafeRedirectPath } from "@/lib/safeRedirect";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { MagicLinkForm } from "@/components/auth/MagicLinkForm";
import { AuthBackground } from "@/components/auth/AuthBackground";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

function SignupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = getSafeRedirectPath(
    searchParams.get("redirect"),
    "/welcome",
  );

  const { data: session } = useSession();

  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
  const [isLoadingGuest, setIsLoadingGuest] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (session?.user && !session.user.isAnonymous) {
      router.replace(redirectUrl);
    }
  }, [session, router, redirectUrl]);

  const handleGoogleSignUp = async () => {
    setIsLoadingGoogle(true);
    setErrorMessage("");
    try {
      await googleSignIn("/welcome");
    } catch (err: any) {
      setErrorMessage(
        err?.message || "Failed to initialize Google authentication.",
      );
      setIsLoadingGoogle(false);
    }
  };

  const handleGuestLogin = async () => {
    setIsLoadingGuest(true);
    setErrorMessage("");

    try {
      const res = await signIn.anonymous();
      if (res?.error) {
        setErrorMessage(
          res.error.message || "Failed to initialize guest session.",
        );
        return;
      }
      router.replace("/welcome");
    } catch (err: any) {
      setErrorMessage(err?.message || "Failed to initialize guest session.");
    } finally {
      setIsLoadingGuest(false);
    }
  };

  return (
    <main className="relative min-h-screen w-screen flex flex-col items-center justify-between bg-vg-canvas text-vg-ink py-8 px-4 font-sans overflow-x-hidden">
      <AuthBackground />
      <AuthHeader mode="signup" />

      <AuthCard
        badgeText="Valoguess Sign Up"
        title="Sign Up to ValoGuess"
        description=""
        errorMessage={errorMessage}
        footer={
          <>
            <div className="pt-4 flex items-center justify-between text-xs">
              <span className="text-vg-ink-muted">Already registered?</span>
              <Link
                href="/login"
                className="text-[#FF4655] hover:text-[#ff6b77] font-semibold flex items-center gap-1 transition"
              >
                <span>Sign In</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </>
        }
      >
        <GoogleAuthButton
          onClick={handleGoogleSignUp}
          isLoading={isLoadingGoogle}
          disabled={isLoadingGuest}
          label="Sign Up with Google"
        />

        <div className="flex items-center gap-3 py-1">
          <span className="h-px flex-1 bg-vg-line" />

          <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-vg-ink-muted">
            or sign up with email
          </span>

          <span className="h-px flex-1 bg-vg-line" />
        </div>


        <MagicLinkForm
          callbackURL="/welcome"
          newUserCallbackURL="/welcome"
          disabled={isLoadingGoogle || isLoadingGuest}
        />

        <div className="flex items-center gap-3 py-1">
          <span className="h-px flex-1 bg-vg-line" />

          <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-vg-ink-muted">
            or play as guest
          </span>

          <span className="h-px flex-1 bg-vg-line" />
        </div>


        <button
          type="button"
          onClick={handleGuestLogin}
          disabled={isLoadingGoogle || isLoadingGuest}
          className="w-full h-11 rounded-xl border border-vg-line bg-vg-surface-alt hover:bg-vg-canvas hover:border-vg-line-strong/40 text-vg-ink font-semibold text-xs tracking-wider uppercase flex items-center justify-center gap-2.5 transition-all duration-200 cursor-pointer disabled:opacity-50 active:scale-[0.99]"
        >
          {isLoadingGuest ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-vg-ink" />
              <span>Creating Guest Profile...</span>
            </>
          ) : (
            <span>Play as Guest</span>
          )}
        </button>
      </AuthCard>

      <div className="relative z-10 w-full text-center text-xs text-vg-ink-muted font-normal select-none shrink-0">
        © 2026 ValoGuess • Made with ❤️ by{" "}
        <a
          href="https://github.com/heyneerav"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#0091ff] hover:text-[#0091ff]/80 transition"
        >
          Neerav
        </a>
      </div>
    </main>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-vg-canvas flex flex-col items-center justify-center text-vg-ink select-none">
          <div className="flex flex-col items-center gap-3">
            <svg viewBox="0 0 100 100" className="w-10 h-10 animate-pulse">
              <path d="M15 15 L45 15 L25 85 Z" className="fill-vg-ink" />
              <path d="M32 15 L52 15 L37 75 Z" fill="#FF4655" />
              <path d="M58 15 L88 15 L78 85 Z" fill="#FF4655" />
            </svg>
            <span className="text-xs text-vg-ink-muted tracking-wider">
              Loading Registration...
            </span>
          </div>
        </main>
      }
    >
      <SignupContent />
    </Suspense>
  );
}
