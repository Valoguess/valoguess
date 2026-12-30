"use client";

import { useState, useCallback } from "react";
import { updateUser, token } from "@/lib/auth-client";
import { clearCachedSocketToken } from "@/socket";
import { refreshAuth, updatePlayerName } from "@/socket/emitter";
import { useAuthStore } from "@/store/authStore";
import { sanitizeDisplayName } from "@/lib/sanitizeDisplayName";
import { toast } from "sonner";

export function useNickname() {
  const { user, setUser } = useAuthStore();
  const [isUpdating, setIsUpdating] = useState(false);

  const updateNickname = useCallback(
    async (rawName: string) => {
      const cleanName = sanitizeDisplayName(rawName);
      if (cleanName.length < 1 || cleanName.length > 24) {
        toast.error("Nickname must be between 1 and 24 characters.");
        return false;
      }

      setIsUpdating(true);
      try {
        const { error } = await updateUser({ name: cleanName });
        if (error) {
          toast.error(error.message || "Failed to update nickname.");
          return false;
        }

        if (user) {
          setUser({ ...user, name: cleanName });
        }

        updatePlayerName(cleanName);

        clearCachedSocketToken();
        const tokenResult = await token();
        if (tokenResult.data?.token) {
          refreshAuth(tokenResult.data.token);
        }

        toast.success("Nickname updated.");
        return true;
      } catch {
        toast.error("Failed to update nickname.");
        return false;
      } finally {
        setIsUpdating(false);
      }
    },
    [user, setUser]
  );

  return {
    updateNickname,
    isUpdating,
  };
}
