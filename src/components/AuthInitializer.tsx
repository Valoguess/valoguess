"use client";

import { useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { useAuthStore, type StoreUser } from "@/store/authStore";

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();

  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    if (!isPending) {
      const currentStoreUser = useAuthStore.getState().user;
      const sessionUser = session?.user as
        | (StoreUser & { username?: string | null })
        | undefined;

      const nextUser: StoreUser | null = sessionUser
        ? {
            ...sessionUser,
            username: sessionUser.username ?? undefined,
            banner: sessionUser.banner ?? undefined,
            tagline: sessionUser.tagline ?? undefined,
          }
        : null;

      if (
        currentStoreUser?.id !== nextUser?.id ||
        currentStoreUser?.name !== nextUser?.name ||
        currentStoreUser?.username !== nextUser?.username ||
        currentStoreUser?.isAnonymous !== nextUser?.isAnonymous ||
        currentStoreUser?.banner !== nextUser?.banner ||
        currentStoreUser?.tagline !== nextUser?.tagline ||
        currentStoreUser?.image !== nextUser?.image
      ) {
        setUser(nextUser);
      }
    }
  }, [session, isPending, setUser]);
  return <>{children}</>;
}
