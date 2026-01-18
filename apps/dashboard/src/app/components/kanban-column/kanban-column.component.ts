import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDropList, CdkDrag } from '@angular/cdk/drag-drop';
import { TaskResponseDto } from '@taskmgmt/data';
import { TaskCardComponent } from '../task-card/task-card.component';

@Component({
  selector: 'app-kanban-column',
  standalone: true,
  imports: [CommonModule, DragDropModule, TaskCardComponent],
  template: `
    <div class="flex flex-col min-w-[300px] w-[300px] rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
      <div class="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
        <h2 class="font-semibold text-sm text-gray-900 dark:text-white flex items-center gap-2">
          <div 
            class="flex h-6 w-6 items-center justify-center rounded"
            [ngClass]="{
              'bg-blue-100 dark:bg-blue-900/30': id === 'todo',
              'bg-amber-100 dark:bg-amber-900/30': id === 'in_progress',
              'bg-green-100 dark:bg-green-900/30': id === 'done'
            }"
          >
            <svg *ngIf="id === 'todo'" class="h-3.5 w-3.5" [ngClass]="{'text-blue-600 dark:text-blue-400': id === 'todo'}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <svg *ngIf="id === 'in_progress'" class="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <svg *ngIf="id === 'done'" class="h-3.5 w-3.5 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <span>{{ title }}</span>
        </h2>
        <span 
          class="inline-flex items-center justify-center h-5 min-w-[20px] rounded-full px-1.5 text-xs font-semibold"
          [ngClass]="{
            'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300': id === 'todo',
            'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300': id === 'in_progress',
            'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300': id === 'done'
          }"
        >
          {{ tasks.length }}
        </span>
      </div>
      <div
        cdkDropList
        [cdkDropListData]="tasks"
        [cdkDropListConnectedTo]="connectedTo"
        (cdkDropListDropped)="onDrop($event)"
        class="flex-1 space-y-2 p-3 min-h-[500px] max-h-[calc(100vh-280px)] overflow-y-auto"
      >
        <div
          *ngFor="let task of tasks"
          cdkDrag
          [cdkDragData]="task"
          class="transition-transform duration-200"
        >
          <app-task-card
            [task]="task"
            (edit)="editTask.emit(task)"
            (delete)="deleteTask.emit(task.id)"
          ></app-task-card>
        </div>
        <div *ngIf="tasks.length === 0" class="flex flex-col items-center justify-center h-32 rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <svg class="h-8 w-8 text-gray-300 dark:text-gray-600 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p class="text-xs font-medium text-gray-400 dark:text-gray-500">No tasks</p>
        </div>
      </div>
    </div>
  `
})
export class KanbanColumnComponent {
  @Input() id!: string;
  @Input() title!: string;
  @Input() tasks: TaskResponseDto[] = [];
  @Input() connectedTo: string[] = [];
  @Output() editTask = new EventEmitter<TaskResponseDto>();
  @Output() deleteTask = new EventEmitter<string>();
  @Output() drop = new EventEmitter<any>();

  onDrop(event: any) {
    this.drop.emit(event);
  }
}
