import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskResponseDto } from '@taskmgmt/data';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="group rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 shadow-sm hover:shadow-md transition-all duration-200 cursor-grab active:cursor-grabbing hover:border-gray-300 dark:hover:border-gray-600">
      <div class="space-y-2">
        <div>
          <h3 class="font-semibold text-sm text-gray-900 dark:text-white mb-1 leading-tight">
            {{ task.title }}
          </h3>
          <p *ngIf="task.description" class="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
            {{ task.description }}
          </p>
        </div>
        
        <div class="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
          <div class="flex gap-1.5 flex-wrap">
            <span 
              class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium"
              [ngClass]="{
                'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300': task.status === 'todo',
                'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300': task.status === 'in_progress',
                'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300': task.status === 'done'
              }"
            >
              <span 
                class="h-1 w-1 rounded-full"
                [ngClass]="{
                  'bg-blue-500': task.status === 'todo',
                  'bg-amber-500': task.status === 'in_progress',
                  'bg-green-500': task.status === 'done'
                }"
              ></span>
              {{ formatStatus(task.status) }}
            </span>
            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400">
              {{ task.category }}
            </span>
          </div>
          
          <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button 
              (click)="edit.emit(); $event.stopPropagation()" 
              class="inline-flex items-center justify-center h-6 w-6 rounded text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
              title="Edit task"
            >
              <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button 
              (click)="delete.emit(); $event.stopPropagation()" 
              class="inline-flex items-center justify-center h-6 w-6 rounded text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
              title="Delete task"
            >
              <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class TaskCardComponent {
  @Input() task!: TaskResponseDto;
  @Output() edit = new EventEmitter<void>();
  @Output() delete = new EventEmitter<void>();

  formatStatus(status: string): string {
    const statusMap: { [key: string]: string } = {
      'todo': 'To Do',
      'in_progress': 'In Progress',
      'done': 'Done',
    };
    return statusMap[status] || status;
  }
}
