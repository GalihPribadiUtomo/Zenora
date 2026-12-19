export type ToastTone = 'success' | 'info' | 'warning';

export interface ToastPayload {
  id: number;
  message: string;
  tone: ToastTone;
}

export const TOAST_EVENT = 'zenora-toast';

let nextToastId = 1;

export function showToast(message: string, tone: ToastTone = 'success'): void {
  if (typeof window === 'undefined' || !message.trim()) return;
  window.dispatchEvent(
    new CustomEvent<ToastPayload>(TOAST_EVENT, {
      detail: { id: nextToastId++, message: message.trim(), tone },
    })
  );
}
