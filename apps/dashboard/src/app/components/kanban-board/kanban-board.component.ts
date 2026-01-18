import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { TaskService } from '../../services/task.service';
import { ThemeService } from '../../services/theme.service';
import { TaskResponseDto, TaskStatus, CreateTaskDto } from '@taskmgmt/data';
import { HeaderComponent } from '../header/header.component';
import { StatsCardsComponent } from '../stats-cards/stats-cards.component';
import { KanbanColumnComponent } from '../kanban-column/kanban-column.component';
import { TaskDialogComponent } from '../task-dialog/task-dialog.component';
import { Subscription } from 'rxjs';

const COLUMNS = [
  { id: 'todo', title: 'To Do' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

@Component({
  selector: 'app-kanban-board',
  standalone: true,
  imports: [
    CommonModule,
    DragDropModule,
    HeaderComponent,
    StatsCardsComponent,
    KanbanColumnComponent,
    TaskDialogComponent,
  ],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-950">
      <app-header (newTask)="handleNewTask()"></app-header>
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <app-stats-cards [tasks]="tasks"></app-stats-cards>
        <div class="flex gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent">
          <app-kanban-column
            *ngFor="let column of columns"
            [id]="column.id"
            [title]="column.title"
            [tasks]="getTasksByStatus(column.id)"
            [connectedTo]="getConnectedColumns(column.id)"
            (editTask)="handleEditTask($event)"
            (deleteTask)="handleDeleteTask($event)"
            (drop)="handleDrop($event, column.id)"
          ></app-kanban-column>
        </div>
      </main>
      <app-task-dialog
        [open]="dialogOpen"
        [task]="editingTask"
        [defaultStatus]="defaultStatus"
        (openChange)="dialogOpen = $event"
        (save)="handleSaveTask($event)"
      ></app-task-dialog>
    </div>
  `
})
export class KanbanBoardComponent implements OnInit, OnDestroy {
  tasks: TaskResponseDto[] = [];
  columns = COLUMNS;
  dialogOpen = false;
  editingTask: TaskResponseDto | null = null;
  defaultStatus: TaskStatus = TaskStatus.TODO;
  private themeSubscription?: Subscription;

  constructor(
    private taskService: TaskService,
    public themeService: ThemeService
  ) {}

  ngOnInit() {
    this.themeService.setTheme(this.themeService.getCurrentTheme());
    this.loadTasks();
  }

  ngOnDestroy() {
    if (this.themeSubscription) {
      this.themeSubscription.unsubscribe();
    }
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target instanceof HTMLSelectElement
    ) {
      return;
    }

    if (event.key === 'n' || event.key === 'N') {
      event.preventDefault();
      this.handleNewTask();
    }

    if (event.key === 't' || event.key === 'T') {
      event.preventDefault();
      this.themeService.toggleTheme();
    }

    if (event.key === 'Escape') {
      if (this.dialogOpen) {
        this.dialogOpen = false;
      }
    }
  }

  loadTasks() {
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
      },
      error: (err) => console.error('Error loading tasks:', err),
    });
  }

  getTasksByStatus(status: string): TaskResponseDto[] {
    return this.tasks.filter((task) => task.status === status);
  }

  getConnectedColumns(currentId: string): string[] {
    return this.columns.filter((col) => col.id !== currentId).map((col) => col.id);
  }

  handleNewTaskForColumn(columnId: string) {
    const status = columnId as TaskStatus;
    this.handleNewTask(status);
  }

  handleNewTask(status: TaskStatus = TaskStatus.TODO) {
    this.editingTask = null;
    this.defaultStatus = status;
    this.dialogOpen = true;
  }

  handleEditTask(task: TaskResponseDto) {
    this.editingTask = task;
    this.defaultStatus = task.status;
    this.dialogOpen = true;
  }

  handleDeleteTask(id: string) {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(id).subscribe({
        next: () => this.loadTasks(),
        error: (err) => console.error('Error deleting task:', err),
      });
    }
  }

  handleSaveTask(formData: CreateTaskDto) {
    if (this.editingTask) {
      this.taskService.updateTask(this.editingTask.id, formData).subscribe({
        next: () => {
          this.dialogOpen = false;
          this.editingTask = null;
          this.loadTasks();
        },
        error: (err) => console.error('Error updating task:', err),
      });
    } else {
      this.taskService.createTask(formData).subscribe({
        next: () => {
          this.dialogOpen = false;
          this.loadTasks();
        },
        error: (err) => console.error('Error creating task:', err),
      });
    }
  }

  handleDrop(event: CdkDragDrop<TaskResponseDto[]>, columnId: string) {
    const task = event.item.data as TaskResponseDto;

    if (!task) return;

    const currentStatus = task.status;
    const newStatus = columnId as TaskStatus;

    if (currentStatus !== newStatus) {
      // Move task to different column
      this.taskService.updateTask(task.id, { status: newStatus }).subscribe({
        next: () => this.loadTasks(),
        error: (err) => console.error('Error moving task:', err),
      });
    } else {
      // Reorder within same column
      const tasksInColumn = this.getTasksByStatus(columnId);
      moveItemInArray(tasksInColumn, event.previousIndex, event.currentIndex);
      // Note: In a real app, you'd save the order to the backend
    }
  }
}
