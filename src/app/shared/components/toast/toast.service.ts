import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  text: string;
  type?: 'success' | 'info' | 'warning' | 'error';
  icon?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  readonly toasts = signal<ToastMessage[]>([]);

  show(text: string, type: 'success' | 'info' | 'warning' | 'error' = 'success', durationMs = 3000): void {
    const id = this.nextId++;
    const toast: ToastMessage = { id, text, type };

    this.toasts.update((items) => [...items, toast]);

    setTimeout(() => {
      this.dismiss(id);
    }, durationMs);
  }

  dismiss(id: number): void {
    this.toasts.update((items) => items.filter((t) => t.id !== id));
  }
}
