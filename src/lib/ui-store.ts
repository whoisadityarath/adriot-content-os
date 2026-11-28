'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface UiState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  paletteOpen: boolean;
  newIdeaOpen: boolean;
  toggleSidebar: () => void;
  setMobileNav: (open: boolean) => void;
  setPalette: (open: boolean) => void;
  setNewIdea: (open: boolean) => void;
}

/** UI-only state (not data). Sidebar preference is remembered. */
export const useUi = create<UiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      paletteOpen: false,
      newIdeaOpen: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setMobileNav: (open) => set({ mobileNavOpen: open }),
      setPalette: (open) => set({ paletteOpen: open }),
      setNewIdea: (open) => set({ newIdeaOpen: open }),
    }),
    {
      name: 'adriot-content-os:ui',
      storage: createJSONStorage(() => (typeof window === 'undefined' ? (undefined as unknown as Storage) : window.localStorage)),
      partialize: (s) => ({ sidebarCollapsed: s.sidebarCollapsed }),
      // Rehydrated after mount (see AppShell) to avoid server/client mismatch.
      skipHydration: true,
    },
  ),
);
