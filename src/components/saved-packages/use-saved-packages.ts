"use client";

import { useCallback, useEffect, useState } from "react";
import type { AuthUser } from "@/types/auth";
import { CLIENT_ROLES } from "@/types/auth";
import {
  removeSavedPackage,
  readSavedPackages,
  SAVED_PACKAGES_CHANGED_EVENT,
  toggleSavedPackage,
  type SavedPackage,
  type SavedPackageList,
} from "@/lib/saved-packages";

type AuthResponse = {
  ok: boolean;
  user?: AuthUser;
};

export function useClientAccount() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        if (response.status === 401) {
          if (active) setUser(null);
          return;
        }
        if (!response.ok) {
          throw new Error("Status akun belum dapat dimuat.");
        }

        const result = (await response.json()) as AuthResponse;
        if (active) {
          setUser(result.ok && result.user && CLIENT_ROLES.includes(result.user.role as (typeof CLIENT_ROLES)[number]) ? result.user : null);
          setAuthError("");
        }
      } catch {
        if (active) {
          setUser(null);
          setAuthError("Status akun belum dapat dimuat. Muat ulang halaman.");
        }
      } finally {
        if (active) setAuthChecked(true);
      }
    }

    function handleUserUpdated(event: Event) {
      const updatedUser = (event as CustomEvent<AuthUser>).detail;
      if (updatedUser) setUser(CLIENT_ROLES.includes(updatedUser.role as (typeof CLIENT_ROLES)[number]) ? updatedUser : null);
    }

    void loadUser();
    window.addEventListener("eohub:user-updated", handleUserUpdated);
    return () => {
      active = false;
      window.removeEventListener("eohub:user-updated", handleUserUpdated);
    };
  }, []);

  return { user, authChecked, authError };
}

export function useSavedPackages(userId: string | null) {
  const [favorites, setFavorites] = useState<SavedPackage[]>([]);
  const [storageError, setStorageError] = useState("");
  const [loadedForUserId, setLoadedForUserId] = useState<string | null>(null);

  const refresh = useCallback(() => {
    if (!userId) {
      setFavorites([]);
      setStorageError("");
      setLoadedForUserId(null);
      return;
    }

    try {
      setFavorites(readSavedPackages(userId, "favorites"));
      setStorageError("");
    } catch {
      setFavorites([]);
      setStorageError(
        "Daftar tersimpan tidak dapat dibaca. Periksa penyimpanan browser Anda.",
      );
    } finally {
      setLoadedForUserId(userId);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) refresh();
    });

    function handleSavedPackagesChanged(event: Event) {
      const changedUserId = (
        event as CustomEvent<{ userId?: string }>
      ).detail?.userId;
      if (changedUserId === userId) refresh();
    }

    function handleStorage(event: StorageEvent) {
      if (userId && event.key?.startsWith(`eohub:saved-packages:${userId}:`)) {
        refresh();
      }
    }

    window.addEventListener(
      SAVED_PACKAGES_CHANGED_EVENT,
      handleSavedPackagesChanged,
    );
    window.addEventListener("storage", handleStorage);
    return () => {
      active = false;
      window.removeEventListener(
        SAVED_PACKAGES_CHANGED_EVENT,
        handleSavedPackagesChanged,
      );
      window.removeEventListener("storage", handleStorage);
    };
  }, [refresh, userId]);

  const toggle = useCallback(
    (list: SavedPackageList, item: SavedPackage) => {
      if (!userId) return;
      try {
        toggleSavedPackage(userId, list, item);
        refresh();
      } catch {
        setStorageError(
          "Tidak dapat menyimpan pilihan. Periksa penyimpanan browser Anda.",
        );
      }
    },
    [refresh, userId],
  );

  const remove = useCallback(
    (list: SavedPackageList, packageId: string) => {
      if (!userId) return;
      try {
        removeSavedPackage(userId, list, packageId);
        refresh();
      } catch {
        setStorageError(
          "Tidak dapat mengubah daftar. Periksa penyimpanan browser Anda.",
        );
      }
    },
    [refresh, userId],
  );

  const isCurrentUserLoaded = loadedForUserId === userId;
  return {
    favorites: isCurrentUserLoaded ? favorites : [],
    storageError: isCurrentUserLoaded ? storageError : "",
    toggle,
    remove,
  };
}
