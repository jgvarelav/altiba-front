import { Component, inject, signal, input, effect, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faPlus,
  faPen,
  faTrash,
  faXmark,
  faBriefcase,
  faMagnifyingGlass,
  faBorderAll,
  faList,
  faRotateLeft,
} from '@fortawesome/free-solid-svg-icons';
import { ProductoApi } from '../../services/producto-api';
import { AuthService } from '../../../../core/services/auth';
import { Producto } from '../../../../core/models/producto.model';
import { ScrollRevealDirective } from '../../../../shared/utils/scroll-reveal.directive';
import { ProductoCard } from '../../components/producto-card/producto-card';
import { SkeletonCardComponent } from '../../../../shared/components/skeleton/skeleton-card';
import { CATEGORIAS } from '../../../../core/models/categorias.const';
import { ToastService } from '../../../../shared/components/toast/toast.service';

type SortOption = 'destacados' | 'recientes' | 'precio-asc' | 'precio-desc' | 'nombre';

@Component({
  selector: 'app-emprendimientos-list',
  imports: [
    RouterLink,
    FormsModule,
    FaIconComponent,
    ScrollRevealDirective,
    ProductoCard,
    SkeletonCardComponent,
  ],
  templateUrl: './emprendimientos-list.html',
})
export class EmprendimientosList {
  private readonly productoApi = inject(ProductoApi);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly categoria = input<string>();

  readonly currentUser = this.authService.currentUser;
  readonly productos = signal<Producto[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  // Interactive filters
  readonly searchQuery = signal('');
  readonly sortBy = signal<SortOption>('destacados');
  readonly viewMode = signal<'grid' | 'list'>('grid');

  readonly faPlus = faPlus;
  readonly faPen = faPen;
  readonly faTrash = faTrash;
  readonly faXmark = faXmark;
  readonly faBriefcase = faBriefcase;
  readonly faMagnifyingGlass = faMagnifyingGlass;
  readonly faBorderAll = faBorderAll;
  readonly faList = faList;
  readonly faRotateLeft = faRotateLeft;

  constructor() {
    effect(() => {
      this.load(this.categoria());
    });
  }

  categoriaLabel(slug: string): string {
    return CATEGORIAS.find((c) => c.value === slug)?.label ?? slug;
  }

  readonly filteredProductos = computed(() => {
    let result = [...this.productos()];

    // Filter by Search Query
    const q = this.searchQuery().trim().toLowerCase();
    if (q) {
      result = result.filter(
        (p) =>
          p.nombre.toLowerCase().includes(q) ||
          (p.ubicacion && p.ubicacion.toLowerCase().includes(q)) ||
          (p.owner?.username && p.owner.username.toLowerCase().includes(q)),
      );
    }

    // Sorting
    switch (this.sortBy()) {
      case 'destacados':
        result.sort((a, b) => (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0));
        break;
      case 'precio-asc':
        result.sort((a, b) => Number(a.precio) - Number(b.precio));
        break;
      case 'precio-desc':
        result.sort((a, b) => Number(b.precio) - Number(a.precio));
        break;
      case 'nombre':
        result.sort((a, b) => a.nombre.localeCompare(b.nombre));
        break;
      case 'recientes':
        result.sort((a, b) =>
          b.createdAt && a.createdAt
            ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            : (b.id ?? 0) - (a.id ?? 0),
        );
        break;
    }

    return result;
  });

  isOwner(producto: Producto): boolean {
    const userId = this.currentUser()?.id;
    return userId !== undefined && producto.owner?.id === userId;
  }

  load(cat?: string): void {
    this.loading.set(true);
    this.productoApi.list(cat).subscribe({
      next: (productos) => {
        this.productos.set(productos);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('No pudimos cargar los emprendimientos.');
        this.loading.set(false);
      },
    });
  }

  remove(producto: Producto): void {
    if (!confirm(`¿Eliminar "${producto.nombre}"?`)) {
      return;
    }

    this.productoApi.remove(producto.documentId).subscribe({
      next: () => {
        this.productos.update((list) => list.filter((p) => p.documentId !== producto.documentId));
        this.toast.show(`Emprendimiento "${producto.nombre}" eliminado`);
      },
      error: () => this.toast.show('No pudimos eliminar el producto', 'error'),
    });
  }
}
