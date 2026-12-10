import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (type() === 'producto') {
      <div class="card overflow-hidden rounded-3xl animate-pulse flex flex-col h-full border border-gray-100">
        <div class="h-48 w-full bg-gray-200"></div>
        <div class="p-4 flex-1 flex flex-col gap-3">
          <div class="h-4 bg-gray-200 rounded-md w-3/4"></div>
          <div class="h-3 bg-gray-200 rounded-md w-1/2"></div>
          <div class="mt-auto pt-3 border-t border-gray-100 flex justify-between items-center">
            <div class="flex items-center gap-2">
              <div class="h-7 w-7 rounded-full bg-gray-200"></div>
              <div class="h-3 bg-gray-200 rounded w-16"></div>
            </div>
            <div class="h-8 w-8 rounded-full bg-gray-200"></div>
          </div>
        </div>
      </div>
    } @else if (type() === 'post') {
      <div class="card overflow-hidden rounded-3xl p-6 animate-pulse flex flex-col gap-4 border border-gray-100">
        <div class="flex items-center gap-3">
          <div class="h-11 w-11 rounded-full bg-gray-200"></div>
          <div class="flex flex-col gap-2 flex-1">
            <div class="h-4 bg-gray-200 rounded w-1/3"></div>
            <div class="h-3 bg-gray-200 rounded w-1/4"></div>
          </div>
        </div>
        <div class="h-5 bg-gray-200 rounded w-3/4"></div>
        <div class="space-y-2">
          <div class="h-3 bg-gray-200 rounded w-full"></div>
          <div class="h-3 bg-gray-200 rounded w-5/6"></div>
        </div>
        <div class="mt-2 flex justify-between items-center pt-3 border-t border-gray-100">
          <div class="h-6 bg-gray-200 rounded-full w-24"></div>
          <div class="h-4 bg-gray-200 rounded w-16"></div>
        </div>
      </div>
    } @else if (type() === 'evento') {
      <div class="card overflow-hidden rounded-3xl animate-pulse flex h-32 border border-gray-100">
        <div class="w-32 bg-gray-200 shrink-0"></div>
        <div class="p-4 flex-1 flex flex-col justify-center gap-2">
          <div class="h-4 bg-gray-200 rounded w-3/4"></div>
          <div class="h-3 bg-gray-200 rounded w-1/2"></div>
          <div class="h-3 bg-gray-200 rounded w-1/3"></div>
        </div>
      </div>
    } @else {
      <div class="card p-5 rounded-2xl animate-pulse space-y-3 border border-gray-100">
        <div class="h-4 bg-gray-200 rounded w-1/2"></div>
        <div class="h-3 bg-gray-200 rounded w-full"></div>
        <div class="h-3 bg-gray-200 rounded w-4/5"></div>
      </div>
    }
  `,
})
export class SkeletonCardComponent {
  readonly type = input<'producto' | 'post' | 'evento' | 'generic'>('producto');
}
