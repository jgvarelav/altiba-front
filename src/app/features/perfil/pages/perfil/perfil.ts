import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faUser,
  faBriefcase,
  faComments,
  faHeart,
  faPlus,
  faPen,
  faTrash,
  faRightFromBracket,
  faLock,
  faArrowRight,
  faArrowUpRightFromSquare,
} from '@fortawesome/free-solid-svg-icons';
import { AuthService } from '../../../../core/services/auth';
import { ProductoApi } from '../../../emprendimientos/services/producto-api';
import { PublicacionApi } from '../../../comunidad/services/publicacion-api';
import { Producto } from '../../../../core/models/producto.model';
import { Publicacion } from '../../../../core/models/comunidad.model';
import { ProductoCard } from '../../../emprendimientos/components/producto-card/producto-card';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { SkeletonCardComponent } from '../../../../shared/components/skeleton/skeleton-card';

const FAVORITES_KEY = 'altiba_favoritos';

@Component({
  selector: 'app-perfil',
  imports: [
    CommonModule,
    RouterLink,
    FaIconComponent,
    ProductoCard,
    SkeletonCardComponent,
  ],
  templateUrl: './perfil.html',
})
export class PerfilComponent {
  private readonly auth = inject(AuthService);
  private readonly productoApi = inject(ProductoApi);
  private readonly publicacionApi = inject(PublicacionApi);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly currentUser = this.auth.currentUser;
  readonly activeTab = signal<'emprendimientos' | 'publicaciones' | 'favoritos'>('emprendimientos');

  readonly loading = signal(true);
  readonly misProductos = signal<Producto[]>([]);
  readonly misPublicaciones = signal<Publicacion[]>([]);
  readonly todosProductos = signal<Producto[]>([]);

  readonly faUser = faUser;
  readonly faBriefcase = faBriefcase;
  readonly faComments = faComments;
  readonly faHeart = faHeart;
  readonly faPlus = faPlus;
  readonly faPen = faPen;
  readonly faTrash = faTrash;
  readonly faRightFromBracket = faRightFromBracket;
  readonly faLock = faLock;
  readonly faArrowRight = faArrowRight;
  readonly faArrowUpRightFromSquare = faArrowUpRightFromSquare;

  readonly favoritos = computed(() => {
    try {
      const favIds: string[] = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      return this.todosProductos().filter((p) => favIds.includes(p.documentId));
    } catch {
      return [];
    }
  });

  constructor() {
    this.loadData();
  }

  loadData(): void {
    const user = this.currentUser();
    this.loading.set(true);

    this.productoApi.list().subscribe({
      next: (prods) => {
        this.todosProductos.set(prods);
        if (user) {
          this.misProductos.set(prods.filter((p) => p.owner?.id === user.id));
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });

    if (user) {
      this.publicacionApi.list().subscribe({
        next: (posts) => {
          this.misPublicaciones.set(posts.filter((p) => p.owner?.id === user.id));
        },
      });
    }
  }

  logout(): void {
    this.auth.logout();
    this.toast.show('Sesión cerrada');
    this.router.navigateByUrl('/');
  }

  deleteProduct(prod: Producto): void {
    if (!confirm(`¿Eliminar tu emprendimiento "${prod.nombre}"?`)) return;

    this.productoApi.remove(prod.documentId).subscribe({
      next: () => {
        this.misProductos.update((list) => list.filter((p) => p.documentId !== prod.documentId));
        this.todosProductos.update((list) => list.filter((p) => p.documentId !== prod.documentId));
        this.toast.show('Emprendimiento eliminado');
      },
      error: () => this.toast.show('No se pudo eliminar el producto', 'error'),
    });
  }
}
