import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskResponseDto } from '@taskmgmt/data';

@Component({
  selector: 'app-stats-cards',
  standalone: true,
  imports: [CommonModule],
  styles: [`
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1rem;
    }
    @media (min-width: 768px) {
      .stats-grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }
    @media (min-width: 1024px) {
      .stats-grid {
        grid-template-columns: repeat(5, 1fr);
      }
    }
  `],
  template: `
    <div class="stats-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem;">
      <!-- To Do Card -->
      <div class="group relative overflow-hidden rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-all duration-200 hover:border-blue-300 dark:hover:border-blue-600 w-full">
        <div class="flex items-center justify-between mb-3">
          <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
            <svg class="h-4 w-4 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
        </div>
        <p class="text-2xl font-bold text-gray-900 dark:text-white mb-1">{{ todoCount }}</p>
        <p class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">To Do</p>
      </div>

      <!-- In Progress Card -->
      <div class="group relative overflow-hidden rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-all duration-200 hover:border-amber-300 dark:hover:border-amber-600 w-full">
        <div class="flex items-center justify-between mb-3">
          <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
            <svg class="h-4 w-4 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
        </div>
        <p class="text-2xl font-bold text-gray-900 dark:text-white mb-1">{{ inProgressCount }}</p>
        <p class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">In Progress</p>
      </div>

      <!-- Done Card -->
      <div class="group relative overflow-hidden rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-all duration-200 hover:border-green-300 dark:hover:border-green-600 w-full">
        <div class="flex items-center justify-between mb-3">
          <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
            <svg class="h-4 w-4 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
        <p class="text-2xl font-bold text-gray-900 dark:text-white mb-1">{{ doneCount }}</p>
        <p class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Done</p>
      </div>

      <!-- Total Card -->
      <div class="group relative overflow-hidden rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-all duration-200 hover:border-purple-300 dark:hover:border-purple-600 w-full">
        <div class="flex items-center justify-between mb-3">
          <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
            <svg class="h-4 w-4 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
        </div>
        <p class="text-2xl font-bold text-gray-900 dark:text-white mb-1">{{ totalCount }}</p>
        <p class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total</p>
      </div>

      <!-- Completion Rate Card -->
      <div class="group relative overflow-hidden rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-all duration-200 hover:border-indigo-300 dark:hover:border-indigo-600 w-full">
        <div class="flex items-center justify-between mb-3">
          <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-900/30">
            <svg class="h-4 w-4 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
        <p class="text-2xl font-bold text-gray-900 dark:text-white mb-1">{{ completionRate }}%</p>
        <p class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Complete</p>
      </div>
    </div>
  `,
})
export class StatsCardsComponent {
  @Input() tasks: TaskResponseDto[] = [];

  get todoCount(): number {
    return this.tasks.filter((t) => t.status === 'todo').length;
  }

  get inProgressCount(): number {
    return this.tasks.filter((t) => t.status === 'in_progress').length;
  }

  get doneCount(): number {
    return this.tasks.filter((t) => t.status === 'done').length;
  }

  get totalCount(): number {
    return this.tasks.length;
  }

  get completionRate(): number {
    return this.totalCount > 0 ? Math.round((this.doneCount / this.totalCount) * 100) : 0;
  }
}
