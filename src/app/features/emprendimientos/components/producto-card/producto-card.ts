import { Component, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faArrowRight,
  faLocationDot,
  faStar,
  faShareNodes,
  faCheck,
  faPhone,
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { Producto } from '../../../../core/models/producto.model';
import { CategoriaApi } from '../../../../core/services/categoria-api';
import { CATEGORIAS } from '../../../../core/models/categorias.const';
import { resolveCategoriaIcon } from '../../../../core/utils/categoria-icon-map';
import { environment } from '../../../../../environments/environment';
import { ToastService } from '../../../../shared/components/toast/toast.service';

@Component({
  selector: 'app-producto-card',
  imports: [RouterLink, FaIconComponent],
  templateUrl: './producto-card.html',
  host: { class: 'block h-full' },
})
export class ProductoCard {
  private readonly toast = inject(ToastService);
  private readonly categorias = toSignal(inject(CategoriaApi).list(), { initialValue: [] });

  readonly producto = input.required<Producto>();
  readonly layout = input<'grid' | 'list'>('grid');

  readonly copied = signal(false);

  readonly faArrowRight = faArrowRight;
  readonly faLocationDot = faLocationDot;
  readonly faStar = faStar;
  readonly faShareNodes = faShareNodes;
  readonly faCheck = faCheck;
  readonly faWhatsapp = faWhatsapp;
  readonly faPhone = faPhone;

  readonly categoria = computed(() => {
    const slug = this.producto().categoria;
    const cms = this.categorias().find((c) => c.slug === slug);
    return {
      nombre: cms?.nombre ?? CATEGORIAS.find((c) => c.value === slug)?.label ?? slug,
      color: cms?.color ?? 'var(--color-altiba-green)',
      icon: resolveCategoriaIcon(cms?.icono ?? ''),
    };
  });

  readonly imageUrl = computed(() => {
    const first = this.producto().imagenes?.[0];
    return first ? environment.apiUrl + first.url : null;
  });

  readonly precio = computed(() => `$${Number(this.producto().precio).toLocaleString('es-CO')}`);

  readonly whatsappHref = computed(() => {
    const raw = this.producto().numero_contacto?.replace(/\D/g, '');
    if (!raw) return null;
    const phone = raw.length === 10 ? `57${raw}` : raw;
    const msg = encodeURIComponent(`¡Hola! Vi tu emprendimiento "${this.producto().nombre}" en Altiba Conecta Lab y me gustaría más información.`);
    return `https://wa.me/${phone}?text=${msg}`;
  });

  copyLink(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const url = `${window.location.origin}/emprendimientos/${this.producto().documentId}`;
    navigator.clipboard.writeText(url).then(() => {
      this.copied.set(true);
      this.toast.show('¡Enlace de emprendimiento copiado!');
      setTimeout(() => this.copied.set(false), 2000);
    });
  }
}
