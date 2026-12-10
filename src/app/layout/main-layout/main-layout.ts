import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from '../components/navbar/navbar';
import { Footer } from '../components/footer/footer';
import { ScrollTopButton } from '../../shared/components/scroll-top-button/scroll-top-button';
import { EnVivoPopup } from '../../shared/components/en-vivo-popup/en-vivo-popup';
import { ToastContainerComponent } from '../../shared/components/toast/toast-container';

@Component({
  selector: 'app-main-layout',
  imports: [Navbar, Footer, RouterOutlet, ScrollTopButton, EnVivoPopup, ToastContainerComponent],
  template: `
    <app-navbar />
    <main class="min-h-screen pt-16 lg:pt-20">
      <router-outlet />
    </main>
    <app-footer />
    <app-scroll-top-button />
    <app-en-vivo-popup />
    <app-toast-container />
  `,
})
export class MainLayout {}
