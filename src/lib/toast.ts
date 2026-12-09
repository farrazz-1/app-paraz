"use client";

import { create } from "zustand";
import { uid } from "./format";

export type ToastTone = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

interface ToastState {
  items: ToastItem[];
  add: (toast: Omit<ToastItem, "id">) => void;
  remove: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  items: [],
  add: (toast) => {
    const id = uid("toast");
    set((s) => ({ items: [...s.items, { ...toast, id }] }));
    setTimeout(() => {
      set((s) => ({ items: s.items.filter((t) => t.id !== id) }));
    }, 4200);
  },
  remove: (id) => set((s) => ({ items: s.items.filter((t) => t.id !== id) })),
}));

export function toast(title: string, options?: { description?: string; tone?: ToastTone }) {
  useToastStore.getState().add({
    title,
    description: options?.description,
    tone: options?.tone ?? "success",
  });
}
