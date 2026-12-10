import { Component, computed, inject, input, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faArrowLeft,
  faPen,
  faTrash,
  faComments,
  faHeart,
  faShareNodes,
  faPaperPlane,
} from '@fortawesome/free-solid-svg-icons';
import { PublicacionApi } from '../../services/publicacion-api';
import { ComentarioApi } from '../../services/comentario-api';
import { AuthService } from '../../../../core/services/auth';
import { Publicacion, Comentario } from '../../../../core/models/comunidad.model';
import { buildComentarioTree } from '../../utils/comentario-tree';
import { ComentarioItem } from '../../components/comentario-item/comentario-item';
import { ToastService } from '../../../../shared/components/toast/toast.service';

const LIKED_POSTS_KEY = 'altiba_liked_posts';

@Component({
  selector: 'app-publicacion-detail',
  imports: [CommonModule, FormsModule, RouterLink, FaIconComponent, ComentarioItem],
  templateUrl: './publicacion-detail.html',
})
export class PublicacionDetail {
  private readonly publicacionApi = inject(PublicacionApi);
  private readonly comentarioApi = inject(ComentarioApi);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly documentId = input.required<string>();

  readonly currentUser = this.authService.currentUser;
  readonly publicacion = signal<Publicacion | null>(null);
  readonly comentarios = signal<Comentario[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly newCommentText = signal('');
  readonly isLiked = signal(false);
  readonly submitting = signal(false);

  readonly tree = computed(() => buildComentarioTree(this.comentarios()));

  readonly faArrowLeft = faArrowLeft;
  readonly faPen = faPen;
  readonly faTrash = faTrash;
  readonly faComments = faComments;
  readonly faHeart = faHeart;
  readonly faShareNodes = faShareNodes;
  readonly faPaperPlane = faPaperPlane;

  readonly onReply = (parentDocumentId: string, contenido: string): void => {
    this.comentarioApi
      .create({ contenido, publicacion: this.documentId(), parent: parentDocumentId })
      .subscribe({
        next: () => {
          this.toast.show('Respuesta publicada con éxito');
          this.loadComentarios();
        },
        error: () => this.toast.show('No pudimos publicar tu respuesta', 'error'),
      });
  };

  readonly onDelete = (commentDocumentId: string): void => {
    this.comentarioApi.remove(commentDocumentId).subscribe({
      next: () => {
        this.toast.show('Comentario eliminado');
        this.loadComentarios();
      },
      error: () => this.toast.show('No pudimos eliminar el comentario', 'error'),
    });
  };

  constructor() {
    effect(() => {
      const documentId = this.documentId();
      this.checkLike(documentId);
      this.loading.set(true);
      this.publicacionApi.getByDocumentId(documentId).subscribe({
        next: (publicacion) => {
          this.publicacion.set(publicacion);
          this.loading.set(false);
        },
        error: () => {
          this.errorMessage.set('No pudimos cargar esta publicación.');
          this.loading.set(false);
        },
      });
      this.loadComentarios();
    });
  }

  private checkLike(docId: string): void {
    try {
      const saved: string[] = JSON.parse(localStorage.getItem(LIKED_POSTS_KEY) || '[]');
      this.isLiked.set(saved.includes(docId));
    } catch {
      this.isLiked.set(false);
    }
  }

  toggleLike(): void {
    const docId = this.documentId();
    try {
      let saved: string[] = JSON.parse(localStorage.getItem(LIKED_POSTS_KEY) || '[]');
      if (saved.includes(docId)) {
        saved = saved.filter((id) => id !== docId);
        this.isLiked.set(false);
        this.toast.show('Me gusta retirado', 'info');
      } else {
        saved.push(docId);
        this.isLiked.set(true);
        this.toast.show('¡Te gusta esta publicación!');
      }
      localStorage.setItem(LIKED_POSTS_KEY, JSON.stringify(saved));
    } catch {
      // storage unavailable
    }
  }

  copyLink(): void {
    navigator.clipboard.writeText(window.location.href).then(() => {
      this.toast.show('¡Enlace de publicación copiado!');
    });
  }

  loadComentarios(): void {
    this.comentarioApi.listByPublicacion(this.documentId()).subscribe({
      next: (comentarios) => this.comentarios.set(comentarios),
    });
  }

  isOwnerOfPost(): boolean {
    const userId = this.currentUser()?.id;
    return userId !== undefined && this.publicacion()?.owner?.id === userId;
  }

  submitTopLevelComment(): void {
    const text = this.newCommentText().trim();
    if (!text || this.submitting()) {
      return;
    }
    this.submitting.set(true);
    this.comentarioApi.create({ contenido: text, publicacion: this.documentId() }).subscribe({
      next: () => {
        this.newCommentText.set('');
        this.submitting.set(false);
        this.toast.show('¡Comentario publicado!');
        this.loadComentarios();
      },
      error: () => {
        this.submitting.set(false);
        this.toast.show('No pudimos publicar tu comentario', 'error');
      },
    });
  }

  removePublicacion(): void {
    const p = this.publicacion();
    if (!p || !confirm(`¿Eliminar "${p.titulo}"?`)) return;

    this.publicacionApi.remove(p.documentId).subscribe({
      next: () => {
        this.toast.show('Publicación eliminada');
        this.router.navigateByUrl('/comunidad');
      },
      error: () => this.toast.show('No pudimos eliminar la publicación', 'error'),
    });
  }
}
