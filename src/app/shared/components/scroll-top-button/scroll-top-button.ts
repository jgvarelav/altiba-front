import { Component, HostListener, computed, signal } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faArrowUp } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-scroll-top-button',
  imports: [FaIconComponent],
  templateUrl: './scroll-top-button.html',
})
export class ScrollTopButton {
  readonly visible = signal(false);
  readonly scrollProgress = signal(0);
  readonly faArrowUp = faArrowUp;

  readonly strokeDashoffset = computed(() => {
    const circumference = 2 * Math.PI * 18; // radius 18 => ~113.1
    const p = this.scrollProgress();
    return circumference - (p / 100) * circumference;
  });

  @HostListener('window:scroll')
  onScroll(): void {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.round((scrollY / docHeight) * 100)) : 0;
    this.scrollProgress.set(progress);
    this.visible.set(scrollY > 250);
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
