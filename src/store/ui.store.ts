import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemePresetKey } from '@/lib/theme';

/**
 * UI State Store — client-only UI preferences.
 *
 * STRICT RULE: This store is for UI concerns only.
 * PROHIBITED: Storing API responses, database entities, or auth state here.
 * All server/remote state belongs to TanStack Query.
 *
 * NOT in this store (they have their own source of truth):
 * - Sidebar open/collapsed → shadcn `SidebarProvider` (`useSidebar()`)
 * - Light/dark/system mode → `next-themes` (`useTheme()`)
 */
interface UIState {
  // TweakCN Color Preset & Radius
  colorPreset: ThemePresetKey;
  setColorPreset: (preset: ThemePresetKey) => void;
  radius: number;
  setRadius: (radius: number) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      // TweakCN Preset
      colorPreset: 'modern-minimal',
      setColorPreset: (colorPreset) => set({ colorPreset }),

      // Border Radius
      radius: 0.5,
      setRadius: (radius) => set({ radius }),
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        colorPreset: state.colorPreset,
        radius: state.radius,
      }),
    },
  ),
);
