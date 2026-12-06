"use client";

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useImperativeHandle,
  useRef,
  type ReactNode,
} from "react";
import type { SakugaToastElement } from "./types";

export interface SakugaToastHandle {
  show: (message: string) => void;
  hide: () => void;
}

export const SakugaToast = forwardRef<SakugaToastHandle, { className?: string }>(
  function SakugaToast({ className }, ref) {
    const node = useRef<SakugaToastElement>(null);
    useImperativeHandle(
      ref,
      () => ({
        show: (message: string) => node.current?.show(message),
        hide: () => node.current?.hide(),
      }),
      [],
    );
    return <sakuga-toast ref={node} className={className} duration={3600} />;
  },
);

const ToastContext = createContext<(message: string) => void>(() => undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const toast = useRef<SakugaToastHandle>(null);
  const show = useCallback((message: string) => {
    toast.current?.show(message);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <SakugaToast ref={toast} className="sk-toast-fixed" />
    </ToastContext.Provider>
  );
}

export function useToast(): (message: string) => void {
  return useContext(ToastContext);
}
