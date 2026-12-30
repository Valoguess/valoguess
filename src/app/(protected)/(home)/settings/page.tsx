"use client";

import { useState, useEffect, useMemo } from "react";
import { User, Shield, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSession, signOut, token } from "@/lib/auth-client";
import { useAuthStore } from "@/store/authStore";
import { updateUser, updateUserProfile } from "@/actions/user";
import { sanitizeDisplayName } from "@/lib/sanitizeDisplayName";
import { PLAYER_BANNERS, getPlayerBanner } from "@/consts";
import { ProfileCardPreview } from "./_components/ProfileCardPreview";
import { IdentitySettingsTab } from "./_components/IdentitySettingsTab";
import { BannerTaglineTab } from "./_components/BannerTaglineTab";
import { PrivacyAccountTab } from "./_components/PrivacyAccountTab";
import { LogoutConfirmationModal } from "../_components/LogoutConfirmationModal";
import { socket, clearCachedSocketToken } from "@/socket";
import { useTempResultStore } from "@/store/tempResultStore";
import { toast } from "sonner";
import { refreshAuth } from "@/socket/emitter";

function getDaysRemaining(updatedAt?: Date | string | null): number {
  if (!updatedAt) return 0;
  const lastChange = new Date(updatedAt).getTime();
  if (Number.isNaN(lastChange)) return 0;
  const elapsedMs = Date.now() - lastChange;
  const elapsedDays = Math.floor(elapsedMs / (1000 * 60 * 60 * 24));
  return Math.max(0, 30 - elapsedDays);
}

export default function SettingsPage() {
  const { data: session, refetch } = useSession();
  const { user, setUser, clearUser } = useAuthStore();

  const isAnonymous = useMemo(() => {
    if (typeof user?.isAnonymous === "boolean") return user.isAnonymous;
    if (typeof (session?.user as any)?.isAnonymous === "boolean") {
      return Boolean((session?.user as any).isAnonymous);
    }
    return Boolean(
      user?.name?.startsWith("Guest") ||
      session?.user?.name?.startsWith("Guest"),
    );
  }, [user, session]);

  const [name, setName] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [tagline, setTagline] = useState<string>("");
  const [selectedBannerId, setSelectedBannerId] = useState<string>("savewidejoy");

  const [nameCooldownDays, setNameCooldownDays] = useState<number>(0);
  const [usernameCooldownDays, setUsernameCooldownDays] = useState<number>(0);

  const [selectedRole, setSelectedRole] = useState<string>("ALL");
  const [bannerSearch, setBannerSearch] = useState<string>("");

  const [activeTab, setActiveTab] = useState<"identity" | "banner" | "privacy">(
    "identity",
  );

  const [isSaving, setIsSaving] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const initialName = user?.name || "AGENT";
    setName(initialName);

    const initialUsername =
      user?.username ||
      initialName.toLowerCase().replace(/[^a-z0-9_]/g, "") ||
      "agent_001";
    setUsername(initialUsername.replace(/^@/, ""));

    setTagline(user?.tagline || "CLUTCH SPECIALIST");

    if (user?.banner) {
      setSelectedBannerId(getPlayerBanner(user.banner).id);
    }

    setNameCooldownDays(getDaysRemaining(user?.nameUpdatedAt));
    setUsernameCooldownDays(getDaysRemaining(user?.usernameUpdatedAt));
  }, [user]);

  const currentBanner = useMemo(() => {
    return getPlayerBanner(selectedBannerId);
  }, [selectedBannerId]);

  const filteredBanners = useMemo(() => {
    return PLAYER_BANNERS.filter((b) => {
      const matchesRole =
        selectedRole === "ALL" ||
        b.category.toUpperCase() === selectedRole.toUpperCase();
      const matchesSearch =
        b.name.toLowerCase().includes(bannerSearch.toLowerCase()) ||
        b.category.toLowerCase().includes(bannerSearch.toLowerCase());
      return matchesRole && matchesSearch;
    });
  }, [selectedRole, bannerSearch]);

  const handleSaveSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);

    try {
      const nextName = sanitizeDisplayName(name);
      const nextUsername = username.trim();
      const nextTagline = tagline.trim();
      const nextBanner = selectedBannerId;

      let updatedIdentity = false;
      let updatedProfile = false;

      if (session?.user?.id) {
        if (nextName !== user?.name || nextUsername !== user?.username) {
          const res = await updateUser({
            name: nextName,
            username: nextUsername,
          });

          if (!res.success) {
            toast.error(res.error || "Failed to update identity");
            setIsSaving(false);
            return;
          }
          updatedIdentity = true;
        }

        if (nextBanner !== user?.banner || nextTagline !== user?.tagline) {
          const res = await updateUserProfile({
            banner: nextBanner,
            tagline: nextTagline,
          });

          if (!res.success) {
            if (updatedIdentity && user) {
              setUser({
                ...user,
                name: nextName,
                username: nextUsername,
                nameUpdatedAt:
                  nextName !== user.name ? new Date() : user.nameUpdatedAt,
                usernameUpdatedAt:
                  nextUsername !== user.username
                    ? new Date()
                    : user.usernameUpdatedAt,
              });
              if (nextUsername !== user.username && usernameCooldownDays === 0) {
                setUsernameCooldownDays(30);
              }
              if (nextName !== user.name && nameCooldownDays === 0) {
                setNameCooldownDays(30);
              }
              await refetch({ query: { disableCookieCache: true } });
              clearCachedSocketToken();
              if (socket.connected) {
                const { data } = await token();
                if (data?.token) {
                  refreshAuth(data.token);
                }
              }
            }
            toast.error(res.error || "Failed to update profile");
            setIsSaving(false);
            return;
          }
          updatedProfile = true;
        }
      }

      if (user) {
        setUser({
          ...user,
          name: nextName,
          username: nextUsername,
          tagline: nextTagline,
          banner: nextBanner,
          nameUpdatedAt:
            nextName !== user.name ? new Date() : user.nameUpdatedAt,
          usernameUpdatedAt:
            nextUsername !== user.username
              ? new Date()
              : user.usernameUpdatedAt,
        });
      }

      if (updatedIdentity || updatedProfile) {
        await refetch({ query: { disableCookieCache: true } });
        clearCachedSocketToken();
        if (socket.connected) {
          const { data } = await token();
          if (data?.token) {
            refreshAuth(data.token);
          }
        }
      }

      if (nextUsername !== user?.username && usernameCooldownDays === 0) {
        setUsernameCooldownDays(30);
      }
      if (nextName !== user?.name && nameCooldownDays === 0) {
        setNameCooldownDays(30);
      }

      toast.success("Profile settings saved successfully!");
    } catch {
      toast.error("Failed to save settings. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    toast.loading("Signing out...", { id: "logout-toast" });
    try {
      socket.disconnect();
      await signOut();
    } catch {
      setIsLoggingOut(false);
      toast.error("Failed to sign out. Please try again.", { id: "logout-toast" });
      return;
    }
    clearCachedSocketToken();
    useTempResultStore.getState().clearTempResultGame();
    clearUser();
    toast.dismiss("logout-toast");
    window.location.href = "/login";
  };

  return (
    <div className="relative min-h-full w-full bg-tabletop text-vg-ink flex flex-col font-body">
      <div className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 py-8 flex flex-col gap-6 pb-16">
        <ProfileCardPreview
          currentBanner={currentBanner}
          name={name}
          username={username}
          tagline={tagline}
          avatarUrl={user?.image}
        />

        <div className="tile-well p-1.5 border border-vg-line inline-flex items-center gap-1.5 overflow-x-auto self-start max-w-full">
          <button
            type="button"
            onClick={() => setActiveTab("identity")}
            className={cn(
              "py-2 px-4 font-display font-extrabold text-xs uppercase tracking-wider transition rounded-md cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap",
              activeTab === "identity"
                ? "token-btn-red"
                : "text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface/60",
            )}
          >
            <User className="h-3.5 w-3.5" />
            <span>Profile</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("banner")}
            className={cn(
              "py-2 px-4 font-display font-extrabold text-xs uppercase tracking-wider transition rounded-md cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap",
              activeTab === "banner"
                ? "token-btn-red"
                : "text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface/60",
            )}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>Banner &amp; Title</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("privacy")}
            className={cn(
              "py-2 px-4 font-display font-extrabold text-xs uppercase tracking-wider transition rounded-md cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap",
              activeTab === "privacy"
                ? "token-btn-red"
                : "text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface/60",
            )}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>Account</span>
          </button>
        </div>

        {activeTab === "identity" && (
          <IdentitySettingsTab
            isAnonymous={isAnonymous}
            username={username}
            setUsername={setUsername}
            usernameCooldownDays={usernameCooldownDays}
            name={name}
            setName={setName}
            nameCooldownDays={nameCooldownDays}
            defaultIconPath={currentBanner.cardPath}
            onSave={() => handleSaveSettings()}
            isSaving={isSaving}
          />
        )}

        {activeTab === "banner" && (
          <BannerTaglineTab
            tagline={tagline}
            setTagline={setTagline}
            bannerSearch={bannerSearch}
            setBannerSearch={setBannerSearch}
            selectedRole={selectedRole}
            setSelectedRole={setSelectedRole}
            filteredBanners={filteredBanners}
            selectedBannerId={selectedBannerId}
            setSelectedBannerId={setSelectedBannerId}
            onSave={() => handleSaveSettings()}
            isSaving={isSaving}
          />
        )}

        {activeTab === "privacy" && (
          <PrivacyAccountTab
            currentBanner={currentBanner}
            name={name}
            username={username}
            isAnonymous={isAnonymous}
            userEmail={user?.email || session?.user?.email}
            onRequestLogout={() => setShowLogoutModal(true)}
          />
        )}
      </div>

      <LogoutConfirmationModal
        isOpen={showLogoutModal}
        onOpenChange={setShowLogoutModal}
        isAnonymous={isAnonymous}
        isLoggingOut={isLoggingOut}
        onConfirmLogout={handleLogout}
      />
    </div>
  );
}
