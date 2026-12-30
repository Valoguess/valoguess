"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, ArrowRight, Flame } from "lucide-react";
import { toast } from "sonner";
import { token, useSession } from "@/lib/auth-client";
import { useAuthStore, type StoreUser } from "@/store/authStore";
import { checkUsername, updateUser } from "@/actions/user";
import { sanitizeDisplayName } from "@/lib/sanitizeDisplayName";
import { socket, clearCachedSocketToken } from "@/socket";
import { refreshAuth } from "@/socket/emitter";
import {
  RANDOM_ADJECTIVES,
  RANDOM_NOUNS,
  UsernameStatus,
} from "@/consts";
import { WelcomeHeader } from "./_components/WelcomeHeader";
import { DisplayNameField } from "./_components/DisplayNameField";
import { TacticalUsernameField } from "./_components/TacticalUsernameField";

export default function WelcomePage() {
  const router = useRouter();
  const { data: session, isPending, refetch } = useSession();
  const { user, setUser } = useAuthStore();

  const sessionUser = session?.user as
    | (StoreUser & { username?: string | null })
    | undefined;

  const isAnonymous = useMemo(() => {
    if (typeof sessionUser?.isAnonymous === "boolean") {
      return sessionUser.isAnonymous;
    }
    if (typeof user?.isAnonymous === "boolean") {
      return user.isAnonymous;
    }
    return false;
  }, [sessionUser?.isAnonymous, user?.isAnonymous]);

  const [displayName, setDisplayName] = useState("");
  const initializedUserIdRef = useRef<string | null>(null);

  const [username, setUsername] = useState("");
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isPending || !sessionUser?.id) return;
    if (initializedUserIdRef.current === sessionUser.id) return;

    const initialDisplayName = (sessionUser.name || "").slice(0, 16);
    const initialHandle = (
      sessionUser.username ||
      sessionUser.email
        ?.split("@")[0]
        ?.replace(/[^a-zA-Z0-9_]/g, "")
        .toLowerCase() ||
      ""
    ).slice(0, 16);

    setDisplayName(initialDisplayName);
    setUsername(initialHandle);
    initializedUserIdRef.current = sessionUser.id;
  }, [isPending, sessionUser]);

  useEffect(() => {
    if (isAnonymous) {
      setUsernameStatus("available");
      setStatusMessage("");
      setSuggestions([]);
      return;
    }

    const cleaned = username.trim().toLowerCase();

    if (!cleaned) {
      setUsernameStatus("idle");
      setStatusMessage("");
      setSuggestions([]);
      return;
    }

    if (cleaned.length < 3) {
      setUsernameStatus("invalid");
      setStatusMessage("Username must be at least 3 characters long");
      setSuggestions([]);
      return;
    }

    if (!/^[a-z0-9_.-]+$/.test(cleaned)) {
      setUsernameStatus("invalid");
      setStatusMessage(
        "Only letters, numbers, underscores, and hyphens allowed",
      );
      setSuggestions([]);
      return;
    }

    if (cleaned.length > 16) {
      setUsernameStatus("invalid");
      setStatusMessage("Username cannot exceed 16 characters");
      setSuggestions([]);
      return;
    }

    if (
      sessionUser?.username &&
      cleaned === sessionUser.username.toLowerCase()
    ) {
      setUsernameStatus("available");
      setStatusMessage("Current username");
      setSuggestions([]);
      return;
    }

    let cancelled = false;

    setUsernameStatus("checking");
    setStatusMessage("Checking availability...");

    const timeout = setTimeout(async () => {
      try {
        const result = await checkUsername(cleaned);
        if (cancelled) return;
  
        setUsernameStatus(result.available ? "available" : "taken");
        setStatusMessage(result.message);
        setSuggestions(
          result.available
            ? []
            : [
                `${cleaned}_val`,
                `${cleaned}${Math.floor(10 + Math.random() * 89)}`,
                `real_${cleaned}`,
              ],
        );
      }
      catch (error) {
        if (cancelled) return;
        setUsernameStatus("invalid");
        setStatusMessage("Error checking username availability");
        setSuggestions([]);
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timeout)
    };
  }, [username, isAnonymous, sessionUser?.username]);

  const handleRandomizeUsername = () => {
    if (isAnonymous) return;
    const adj =
      RANDOM_ADJECTIVES[
        Math.floor(Math.random() * RANDOM_ADJECTIVES.length)
      ].toLowerCase();
    const noun =
      RANDOM_NOUNS[
        Math.floor(Math.random() * RANDOM_NOUNS.length)
      ].toLowerCase();
    const num = Math.floor(10 + Math.random() * 90);
    const newHandle = `${adj}_${noun}${num}`;
    setUsername(newHandle);

    if (!displayName) {
      setDisplayName(
        `${adj.charAt(0).toUpperCase() + adj.slice(1)} ${noun.charAt(0).toUpperCase() + noun.slice(1)}`,
      );
    }
  };

  const handleApplySuggestion = (sug: string) => {
    if (isAnonymous) return;
    setUsername(sug);
  };

  const handleCompleteOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!sessionUser?.id) {
      toast.error("Session is still loading. Please try again.");
      return;
    }

    const cleanedDisplayName = sanitizeDisplayName(displayName);
    let finalDisplayName = "";
    let finalUsername = "";

    if (isAnonymous) {
      finalDisplayName = cleanedDisplayName || sessionUser.name || user?.name || "Agent";
      finalUsername =
        username.trim().toLowerCase() ||
        sessionUser.username ||
        user?.username ||
        "guest";
    } else {
      finalDisplayName = cleanedDisplayName || username.trim() || "Agent";
      finalUsername = username.trim().toLowerCase();

      if (
        usernameStatus === "invalid" ||
        usernameStatus === "taken" ||
        usernameStatus === "checking"
      ) {
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const res = await updateUser(
        isAnonymous
          ? { name: finalDisplayName }
          : { name: finalDisplayName, username: finalUsername },
      );

      if (!res?.success) {
        toast.error(res?.error || "Failed to update profile");
        setIsSubmitting(false);
        return;
      }

      await refetch({ query: { disableCookieCache: true } });

      clearCachedSocketToken();
      if (socket.connected) {
        const { data } = await token();
        if (data?.token) {
          refreshAuth(data.token);
        }
      }

      setUser({
        id: sessionUser.id,
        name: finalDisplayName,
        username: finalUsername,
        email: sessionUser.email || user?.email || undefined,
        image: sessionUser.image || user?.image || null,
        banner: sessionUser.banner ?? user?.banner ?? undefined,
        tagline: sessionUser.tagline ?? user?.tagline ?? undefined,
        isAnonymous,
      });

      router.push("/lobby");
    } catch {
      toast.error("Failed to update profile. Please try again.");
      setIsSubmitting(false);
    }
  };

  const cleanedDisplayNameLength = sanitizeDisplayName(displayName).length;
  const isFormValid = isAnonymous
    ? cleanedDisplayNameLength >= 1 && cleanedDisplayNameLength <= 16
    : cleanedDisplayNameLength >= 1 &&
      cleanedDisplayNameLength <= 16 &&
      username.trim().length >= 3 &&
      usernameStatus === "available";

  return (
    <main className="relative min-h-screen w-screen flex flex-col items-center justify-between bg-vg-canvas text-vg-ink py-8 px-4 font-sans overflow-x-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none select-none">
        <Image
          src="/bg/bg2.webp"
          alt="ValoGuess Background"
          fill
          priority
          quality={100}
          className="object-cover opacity-10 dark:opacity-20 object-center scale-[1.01]"
        />
        <div className="absolute inset-0 bg-linear-to-t from-vg-canvas via-vg-canvas/85 to-vg-canvas dark:from-[#040609] dark:via-[#040609]/85 dark:to-[#040609]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,var(--vg-canvas)_90%)] dark:bg-[radial-gradient(circle_at_center,transparent_0%,#040609_90%)]" />
      </div>

      <WelcomeHeader />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 w-full max-w-lg my-auto py-4"
      >
        <div className="rounded-2xl border border-vg-line bg-vg-surface/95 backdrop-blur-2xl p-7 sm:p-9 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-linear-to-r from-transparent via-[#FF4655] to-transparent opacity-90" />

          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-[#FF4655]/15 border border-[#FF4655]/30 text-[#FF4655] mb-3">
              <Flame className="h-3 w-3" /> Identity Initialization
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-vg-ink mb-2 font-sans">
              Set Up Your Profile
            </h1>
            <p className="text-sm text-vg-ink-muted leading-relaxed font-normal">
              {isAnonymous
                ? "Pick any display name to jump in. Your guest username stays fixed until you sign in."
                : "Enter your in-game display name and choose a unique tactical handle."}
            </p>
          </div>

          <form
            onSubmit={handleCompleteOnboarding}
            className="space-y-5 text-left"
          >
            <DisplayNameField
              isAnonymous={isAnonymous}
              displayName={displayName}
              setDisplayName={setDisplayName}
            />

            <TacticalUsernameField
              isAnonymous={isAnonymous}
              username={username}
              setUsername={setUsername}
              usernameStatus={usernameStatus}
              statusMessage={statusMessage}
              suggestions={suggestions}
              onApplySuggestion={handleApplySuggestion}
              onRandomize={handleRandomizeUsername}
            />

            <div className="pt-3">
              <button
                type="submit"
                disabled={!isFormValid || isSubmitting}
                className="w-full h-12 rounded-xl bg-[#FF4655] hover:bg-[#e03847] text-white font-semibold text-sm uppercase tracking-wider shadow-[0_0_25px_rgba(255,70,85,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:pointer-events-none active:scale-[0.99]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>INITIALIZING PROFILE...</span>
                  </>
                ) : (
                  <>
                    <span>CONFIRM IDENTITY & ENTER LOBBY</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </motion.div>

      <div className="relative z-10 w-full text-center text-xs text-vg-ink-muted font-normal select-none shrink-0">
        © 2026 ValoGuess • Identity Initialization
      </div>
    </main>
  );
}
