import { create } from 'zustand';
import { api } from '../api/client';

interface PlaygroundState {
  input: string;
  reply: string | null;
  source: string | null; // "provider · model"
  loading: boolean;
  error: string | null;
  setInput: (value: string) => void;
  send: () => Promise<void>;
}

export const usePlaygroundStore = create<PlaygroundState>((set, get) => ({
  input: '',
  reply: null,
  source: null,
  loading: false,
  error: null,
  setInput: (value) => set({ input: value }),
  send: async () => {
    const prompt = get().input.trim();
    if (!prompt || get().loading) return;
    set({ loading: true, error: null });
    try {
      const res = await api.playground(prompt);
      set({
        reply: res.reply,
        source: `${res.provider} · ${res.model}`,
        loading: false,
      });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Something went wrong.',
        loading: false,
      });
    }
  },
}));
