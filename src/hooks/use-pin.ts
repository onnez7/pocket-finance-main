import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface PinStore {
  pin: string | null;
  isPinEnabled: boolean;
  isUnlocked: boolean;
  setPin: (pin: string | null) => void;
  enablePin: () => void;
  disablePin: () => void;
  unlock: () => void;
  lock: () => void;
}

export const usePinStore = create<PinStore>()(
  persist(
    (set) => ({
      pin: null,
      isPinEnabled: false,
      isUnlocked: false,
      setPin: (pin) => set({ pin }),
      enablePin: () => set({ isPinEnabled: true }),
      disablePin: () => set({ isPinEnabled: false, pin: null }),
      unlock: () => set({ isUnlocked: true }),
      lock: () => set({ isUnlocked: false }),
    }),
    {
      name: 'pin-storage',
      partialize: (state) => ({ pin: state.pin, isPinEnabled: state.isPinEnabled }),
    }
  )
);
