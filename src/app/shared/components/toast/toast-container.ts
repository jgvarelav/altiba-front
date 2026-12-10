import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faCheckCircle, faCircleInfo, faTriangleExclamation, faCircleXmark, faXmark } from '@fortawesome/free-solid-svg-icons';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule, FaIconComponent],
  template: `
    <aside
      aria-label="Notificaciones"
      aria-live="polite"
      class="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full px-4"
    >
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          role="status"
          class="pointer-events-auto flex items-center gap-3 rounded-2xl bg-altiba-dark/95 text-white px-4 py-3 shadow-2xl backdrop-blur-md border border-white/10 transition-all duration-300 animate-slide-in"
        >
          <span class="grid h-8 w-8 shrink-0 place-items-center rounded-xl" [ngClass]="iconBg(toast.type)">
            <fa-icon [icon]="getIcon(toast.type)" class="text-sm" />
          </span>

          <p class="text-sm font-medium leading-tight flex-1">{{ toast.text }}</p>

          <button
            type="button"
            (click)="toastService.dismiss(toast.id)"
            class="text-white/60 hover:text-white transition-colors p-1"
            aria-label="Cerrar notificación"
          >
            <fa-icon [icon]="faXmark" class="text-xs" />
          </button>
        </div>
      }
    </aside>
  `,
  styles: [`
    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(12px) scale(0.96);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
    .animate-slide-in {
      animation: slideIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
  `],
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
  readonly faXmark = faXmark;

  getIcon(type?: string) {
    switch (type) {
      case 'error':
        return faCircleXmark;
      case 'warning':
        return faTriangleExclamation;
      case 'info':
        return faCircleInfo;
      default:
        return faCheckCircle;
    }
  }

  iconBg(type?: string): string {
    switch (type) {
      case 'error':
        return 'bg-red-500/20 text-red-400';
      case 'warning':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'info':
        return 'bg-sky-500/20 text-sky-400';
      default:
        return 'bg-altiba-green/20 text-altiba-green';
    }
  }
}
