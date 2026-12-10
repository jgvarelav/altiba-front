import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faPlus,
  faComments,
  faUserGroup,
  faArrowRight,
  faQuoteRight,
  faMagnifyingGlass,
  faXmark,
  faFire,
  faClock,
  faHeart,
  faUser,
  faShareNodes,
  faCheck,
} from '@fortawesome/free-solid-svg-icons';
import { PublicacionApi } from '../../services/publicacion-api';
import { AuthService } from '../../../../core/services/auth';
import { Publicacion } from '../../../../core/models/comunidad.model';
import { ScrollRevealDirective } from '../../../../shared/utils/scroll-reveal.directive';
import { SkeletonCardComponent } from '../../../../shared/components/skeleton/skeleton-card';
import { ToastService } from '../../../../shared/components/toast/toast.service';

const LIKED_POSTS_KEY = 'altiba_liked_posts';

@Component({
  selector: 'app-comunidad-list',
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    FaIconComponent,
    ScrollRevealDirective,
    SkeletonCardComponent,
  ],
  templateUrl: './comunidad-list.html',
})
export class ComunidadList {
  private readonly publicacionApi = inject(PublicacionApi);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly currentUser = this.authService.currentUser;
  readonly publicaciones = signal<Publicacion[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  readonly searchQuery = signal('');
  readonly activeTab = signal<'recientes' | 'comentadas' | 'propias'>('recientes');
  readonly likedPosts = signal<Set<string>>(new Set());

  readonly faPlus = faPlus;
  readonly faComments = faComments;
  readonly faUserGroup = faUserGroup;
  readonly faArrowRight = faArrowRight;
  readonly faQuoteRight = faQuoteRight;
  readonly faMagnifyingGlass = faMagnifyingGlass;
  readonly faXmark = faXmark;
  readonly faFire = faFire;
  readonly faClock = faClock;
  readonly faHeart = faHeart;
  readonly faUser = faUser;
  readonly faShareNodes = faShareNodes;
  readonly faCheck = faCheck;

  constructor() {
    this.initLikes();
    this.publicacionApi.list().subscribe({
      next: (publicaciones) => {
        this.publicaciones.set(publicaciones);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('No pudimos cargar la comunidad.');
        this.loading.set(false);
      },
    });
  }

  private initLikes(): void {
    try {
      const saved: string[] = JSON.parse(localStorage.getItem(LIKED_POSTS_KEY) || '[]');
      this.likedPosts.set(new Set(saved));
    } catch {
      // storage unavailable
    }
  }

  toggleLike(event: MouseEvent, docId: string): void {
    event.preventDefault();
    event.stopPropagation();

    const set = new Set(this.likedPosts());
    if (set.has(docId)) {
      set.delete(docId);
      this.toast.show('Me gusta retirado', 'info');
    } else {
      set.add(docId);
      this.toast.show('¡Te gusta esta publicación!');
    }
    this.likedPosts.set(set);
    localStorage.setItem(LIKED_POSTS_KEY, JSON.stringify(Array.from(set)));
  }

  isLiked(docId: string): boolean {
    return this.likedPosts().has(docId);
  }

  copyPostLink(event: MouseEvent, docId: string): void {
    event.preventDefault();
    event.stopPropagation();
    const url = `${window.location.origin}/comunidad/${docId}`;
    navigator.clipboard.writeText(url).then(() => {
      this.toast.show('¡Enlace de publicación copiado!');
    });
  }

  readonly filteredPublicaciones = computed(() => {
    let list = [...this.publicaciones()];

    // Search filter
    const q = this.searchQuery().trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.titulo.toLowerCase().includes(q) ||
          p.contenido.toLowerCase().includes(q) ||
          (p.owner?.username && p.owner.username.toLowerCase().includes(q)),
      );
    }

    // Tabs filter & sort
    const currentUserId = this.currentUser()?.id;
    if (this.activeTab() === 'propias' && currentUserId) {
      list = list.filter((p) => p.owner?.id === currentUserId);
    }

    switch (this.activeTab()) {
      case 'comentadas':
        list.sort((a, b) => (b.comentarios?.length ?? 0) - (a.comentarios?.length ?? 0));
        break;
      case 'recientes':
      default:
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }

    return list;
  });

  avatarColor(username: string | undefined): string {
    const colors = ['#4abdac', '#fc4a1a', '#ffb600', '#238576', '#143833', '#e0794a'];
    let h = 0;
    for (const char of username ?? '') {
      h = (h * 31 + char.charCodeAt(0)) >>> 0;
    }
    return colors[h % colors.length];
  }
}
