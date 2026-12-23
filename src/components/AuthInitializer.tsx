"use client";

import { useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { useAuthStore, type StoreUser } from "@/store/authStore";

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();

  const storeUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    if (!isPending) {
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
        storeUser?.id !== nextUser?.id ||
        storeUser?.name !== nextUser?.name ||
        storeUser?.isAnonymous !== nextUser?.isAnonymous ||
        storeUser?.banner !== nextUser?.banner ||
        storeUser?.tagline !== nextUser?.tagline ||
        storeUser?.image !== nextUser?.image
      ) {
        setUser(nextUser);
      }
    }
  }, [session, isPending, storeUser]);
  return <>{children}</>;
}
