import { Component, HostListener, computed, inject, input, signal, effect } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faArrowLeft,
  faNewspaper,
  faClock,
  faShareNodes,
  faCheck,
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp, faFacebookF } from '@fortawesome/free-brands-svg-icons';
import { NoticiaApi } from '../../../../core/services/noticia-api';
import { Noticia } from '../../../../core/models/noticia.model';
import { environment } from '../../../../../environments/environment';
import { noticiaFechaLarga } from '../../utils/noticia-format';
import { ToastService } from '../../../../shared/components/toast/toast.service';

@Component({
  selector: 'app-noticia-detail',
  imports: [RouterLink, FaIconComponent],
  templateUrl: './noticia-detail.html',
})
export class NoticiaDetail {
  private readonly noticiaApi = inject(NoticiaApi);
  private readonly toast = inject(ToastService);

  readonly documentId = input.required<string>();

  readonly apiUrl = environment.apiUrl;
  readonly noticia = signal<Noticia | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly readingProgress = signal(0);
  readonly copied = signal(false);

  readonly faArrowLeft = faArrowLeft;
  readonly faNewspaper = faNewspaper;
  readonly faClock = faClock;
  readonly faShareNodes = faShareNodes;
  readonly faCheck = faCheck;
  readonly faWhatsapp = faWhatsapp;
  readonly faFacebookF = faFacebookF;

  readonly tiempoLectura = computed(() => {
    const text = this.noticia()?.descripcion ?? '';
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.ceil(words / 180));
    return `${mins} min de lectura`;
  });

  @HostListener('window:scroll')
  onScroll(): void {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.round((scrollY / docHeight) * 100)) : 0;
    this.readingProgress.set(progress);
  }

  constructor() {
    effect(() => {
      this.loading.set(true);
      this.noticiaApi.getByDocumentId(this.documentId()).subscribe({
        next: (noticia) => {
          this.noticia.set(noticia);
          this.loading.set(false);
        },
        error: () => {
          this.errorMessage.set('No pudimos cargar esta noticia.');
          this.loading.set(false);
        },
      });
    });
  }

  copyLink(): void {
    navigator.clipboard.writeText(window.location.href).then(() => {
      this.copied.set(true);
      this.toast.show('¡Enlace de noticia copiado!');
      setTimeout(() => this.copied.set(false), 2000);
    });
  }

  shareWhatsapp(): void {
    const text = encodeURIComponent(`Noticia en Altiba Conecta Lab: "${this.noticia()?.titulo}"\n${window.location.href}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  }

  shareFacebook(): void {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
  }

  fechaLarga(fecha: string): string {
    return noticiaFechaLarga(fecha);
  }

  imagenUrl(noticia: Noticia): string | null {
    return noticia.imagen ? this.apiUrl + noticia.imagen.url : null;
  }
}
