import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { DrawerModule } from 'primeng/drawer';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faUser,
  faXmark,
  faRightFromBracket,
  faMagnifyingGlass,
  faEnvelope,
} from '@fortawesome/free-solid-svg-icons';
import {
  faInstagram,
  faFacebookF,
  faYoutube,
  faTiktok,
  faWhatsapp,
} from '@fortawesome/free-brands-svg-icons';
import { NAV_ITEMS } from '../../nav-items';
import { AuthService } from '../../../core/services/auth';
import { SOPORTE, soporteMailHref, soporteWhatsappHref } from '../../../core/models/soporte.const';

@Component({
  selector: 'app-sidebar',
  imports: [DrawerModule, FaIconComponent, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly visible = signal(false);

  readonly navItems = NAV_ITEMS;
  readonly currentUser = this.authService.currentUser;

  // Same support channels as the navbar's "Soporte" menu, which is hidden below lg.
  readonly soporte = SOPORTE;
  readonly supportMailHref = soporteMailHref('Soporte Altiba Conecta Lab');
  readonly supportWhatsappHref = computed(() => {
    const user = this.currentUser()?.username;
    return soporteWhatsappHref(
      `Hola, necesito soporte con Altiba Conecta Lab${user ? ` (usuario: ${user})` : ''}.`,
    );
  });

  readonly faUser = faUser;
  readonly faMagnifyingGlass = faMagnifyingGlass;
  readonly faEnvelope = faEnvelope;
  readonly faWhatsapp = faWhatsapp;
  readonly faXmark = faXmark;
  readonly faRightFromBracket = faRightFromBracket;
  readonly faInstagram = faInstagram;
  readonly faFacebookF = faFacebookF;
  readonly faYoutube = faYoutube;
  readonly faTiktok = faTiktok;

  open(): void {
    this.visible.set(true);
  }

  close(): void {
    this.visible.set(false);
  }

  logout(): void {
    this.authService.logout();
    this.close();
    this.router.navigateByUrl('/');
  }
}
