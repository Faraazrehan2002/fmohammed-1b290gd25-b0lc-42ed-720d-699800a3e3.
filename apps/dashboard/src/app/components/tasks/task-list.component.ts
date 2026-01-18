import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { ThemeService } from '../../services/theme.service';
import { TaskResponseDto, TaskStatus, CreateTaskDto } from '@taskmgmt/data';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div class="max-w-6xl mx-auto px-4 py-8">
        <!-- Header -->
        <div class="mb-8">
          <div class="flex justify-between items-center mb-6">
            <div>
              <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-1">Task Management</h1>
              <p class="text-gray-600 dark:text-gray-400">Stay organized and productive</p>
            </div>
            <div class="flex gap-3">
              <button
                (click)="themeService.toggleTheme()"
                class="p-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
                title="Toggle theme (T)"
              >
                <span class="text-xl">{{ themeService.getCurrentTheme() === 'dark' ? '☀️' : '🌙' }}</span>
              </button>
              <button
                (click)="showCreateModal = true"
                class="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-700 dark:hover:bg-indigo-800 text-white font-medium transition-all shadow-md hover:shadow-lg"
                title="Create new task (N)"
              >
                + New Task
              </button>
            </div>
          </div>

          <!-- Stats Card -->
          <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6 border border-gray-200 dark:border-gray-700">
            <h3 class="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Task Overview</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div class="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                <div class="flex justify-between items-center mb-2">
                  <span class="text-sm font-medium text-blue-700 dark:text-blue-300">Todo</span>
                  <span class="text-lg font-bold text-blue-900 dark:text-blue-100">{{ taskStats.todo }}</span>
                </div>
                <div class="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2.5">
                  <div class="bg-blue-600 dark:bg-blue-500 h-2.5 rounded-full transition-all duration-500" [style.width.%]="taskStats.todoPercent"></div>
                </div>
              </div>
              <div class="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
                <div class="flex justify-between items-center mb-2">
                  <span class="text-sm font-medium text-yellow-700 dark:text-yellow-300">In Progress</span>
                  <span class="text-lg font-bold text-yellow-900 dark:text-yellow-100">{{ taskStats.inProgress }}</span>
                </div>
                <div class="w-full bg-yellow-200 dark:bg-yellow-800 rounded-full h-2.5">
                  <div class="bg-yellow-600 dark:bg-yellow-500 h-2.5 rounded-full transition-all duration-500" [style.width.%]="taskStats.inProgressPercent"></div>
                </div>
              </div>
              <div class="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                <div class="flex justify-between items-center mb-2">
                  <span class="text-sm font-medium text-green-700 dark:text-green-300">Done</span>
                  <span class="text-lg font-bold text-green-900 dark:text-green-100">{{ taskStats.done }}</span>
                </div>
                <div class="w-full bg-green-200 dark:bg-green-800 rounded-full h-2.5">
                  <div class="bg-green-600 dark:bg-green-500 h-2.5 rounded-full transition-all duration-500" [style.width.%]="taskStats.donePercent"></div>
                </div>
              </div>
            </div>
            <div class="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
              <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Total: {{ taskStats.total }}</span>
              <span class="text-lg font-bold text-green-600 dark:text-green-400">Completion: {{ taskStats.completionRate }}%</span>
            </div>
          </div>

          <!-- Shortcuts -->
          <div class="mb-4 text-xs text-gray-500 dark:text-gray-400">
            <span class="font-medium">Shortcuts:</span> N (New) | T (Theme) | Esc (Close)
          </div>

          <!-- Filters -->
          <div class="flex gap-3 flex-wrap mb-6">
            <select [(ngModel)]="selectedCategory" (change)="filterTasks()" class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
              <option value="">All Categories</option>
              <option *ngFor="let cat of categories" [value]="cat">{{ cat }}</option>
            </select>
            <select [(ngModel)]="selectedStatus" (change)="filterTasks()" class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
              <option value="">All Statuses</option>
              <option value="todo">Todo</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
            <select [(ngModel)]="sortBy" (change)="filterTasks()" class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
              <option value="createdAt">Sort by Date</option>
              <option value="title">Sort by Title</option>
              <option value="category">Sort by Category</option>
            </select>
          </div>
        </div>

        <!-- Task List -->
        <div cdkDropList (cdkDropListDropped)="onDrop($event)" class="space-y-3">
          <div
            *ngFor="let task of filteredTasks"
            cdkDrag
            class="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-4 hover:shadow-lg transition-all"
          >
            <div class="flex items-start gap-4">
              <!-- Drag Handle -->
              <div
                cdkDragHandle
                class="flex-shrink-0 mt-1 cursor-grab active:cursor-grabbing p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 dark:text-gray-500"
                title="Drag to reorder"
              >
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 5h2v2H9V5zm0 6h2v2H9v-2zm0 6h2v2H9v-2zm4-12h2v2h-2V5zm0 6h2v2h-2v-2zm0 6h2v2h-2v-2z"/>
                </svg>
              </div>

              <!-- Task Content -->
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-4">
                  <div class="flex-1">
                    <h3 class="font-semibold text-lg text-gray-900 dark:text-white mb-1">{{ task.title }}</h3>
                    <p class="text-gray-600 dark:text-gray-400 text-sm mb-3" *ngIf="task.description">{{ task.description }}</p>
                    <div class="flex flex-wrap gap-2">
                      <span
                        class="px-2.5 py-1 text-xs font-medium rounded-full"
                        [ngClass]="{
                          'bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200': task.status === 'todo',
                          'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200': task.status === 'in_progress',
                          'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200': task.status === 'done'
                        }"
                      >
                        {{ task.status }}
                      </span>
                      <span class="px-2.5 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full">
                        {{ task.category }}
                      </span>
                    </div>
                  </div>

                  <!-- Actions -->
                  <div class="flex items-center gap-2 flex-shrink-0">
                    <select
                      [(ngModel)]="task.status"
                      (change)="updateTaskStatus(task)"
                      class="px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    >
                      <option value="todo">Todo</option>
                      <option value="in_progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                    <button
                      (click)="editTask(task)"
                      class="px-3 py-1.5 rounded bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-800 text-sm font-medium transition-all"
                    >
                      Edit
                    </button>
                    <button
                      (click)="deleteTask(task.id)"
                      class="px-3 py-1.5 rounded bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800 text-sm font-medium transition-all"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="filteredTasks.length === 0" class="text-center py-12">
          <p class="text-lg font-medium text-gray-600 dark:text-gray-400">No tasks found</p>
        </div>

        <!-- Modal -->
        <div
          *ngIf="showCreateModal || editingTask"
          class="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50"
          (click)="closeModal()"
        >
          <div
            class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-md mx-4"
            (click)="$event.stopPropagation()"
          >
            <div class="flex justify-between items-center mb-4">
              <h3 class="text-xl font-bold text-gray-900 dark:text-white">
                {{ editingTask ? 'Edit Task' : 'Create Task' }}
              </h3>
              <button (click)="closeModal()" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-2xl">×</button>
            </div>
            <form (ngSubmit)="saveTask()">
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title *</label>
                  <input
                    type="text"
                    [(ngModel)]="taskForm.title"
                    name="title"
                    required
                    class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter task title"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                  <textarea
                    [(ngModel)]="taskForm.description"
                    name="description"
                    class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                    rows="3"
                    placeholder="Enter task description"
                  ></textarea>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category *</label>
                  <input
                    type="text"
                    [(ngModel)]="taskForm.category"
                    name="category"
                    required
                    class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="e.g., Work, Personal"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                  <select
                    [(ngModel)]="taskForm.status"
                    name="status"
                    class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="todo">Todo</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>
              <div class="mt-6 flex gap-3 justify-end">
                <button
                  type="button"
                  (click)="closeModal()"
                  class="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-700 dark:hover:bg-indigo-800 text-white font-medium"
                >
                  {{ editingTask ? 'Update' : 'Create' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cdk-drag-preview {
      box-sizing: border-box;
      border-radius: 0.5rem;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
      opacity: 0.9;
      background: white;
    }

    .dark .cdk-drag-preview {
      background: rgb(31 41 55);
    }

    .cdk-drag-placeholder {
      opacity: 0.3;
      background: rgba(99, 102, 241, 0.1);
      border: 2px dashed rgb(99, 102, 241);
    }

    .cdk-drop-list-dragging .cdk-drag:not(.cdk-drag-placeholder) {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
  `]
})
export class TaskListComponent implements OnInit, OnDestroy {
  tasks: TaskResponseDto[] = [];
  filteredTasks: TaskResponseDto[] = [];
  selectedCategory = '';
  selectedStatus = '';
  sortBy = 'createdAt';
  categories: string[] = [];
  showCreateModal = false;
  editingTask: TaskResponseDto | null = null;
  taskForm: CreateTaskDto = {
    title: '',
    description: '',
    category: '',
    status: TaskStatus.TODO,
  };
  taskStats = {
    total: 0,
    todo: 0,
    inProgress: 0,
    done: 0,
    todoPercent: 0,
    inProgressPercent: 0,
    donePercent: 0,
    completionRate: 0,
  };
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
      if (!this.showCreateModal && !this.editingTask) {
        this.showCreateModal = true;
      }
    }

    if (event.key === 't' || event.key === 'T') {
      event.preventDefault();
      this.themeService.toggleTheme();
    }

    if (event.key === 'Escape') {
      if (this.showCreateModal || this.editingTask) {
        this.closeModal();
      }
    }
  }

  loadTasks() {
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.categories = [...new Set(tasks.map((t) => t.category))];
        this.calculateStats();
        this.filterTasks();
      },
      error: (err) => console.error('Error loading tasks:', err),
    });
  }

  calculateStats() {
    this.taskStats.total = this.tasks.length;
    this.taskStats.todo = this.tasks.filter((t) => t.status === TaskStatus.TODO).length;
    this.taskStats.inProgress = this.tasks.filter(
      (t) => t.status === TaskStatus.IN_PROGRESS,
    ).length;
    this.taskStats.done = this.tasks.filter((t) => t.status === TaskStatus.DONE).length;

    this.taskStats.todoPercent =
      this.taskStats.total > 0
        ? Math.round((this.taskStats.todo / this.taskStats.total) * 100)
        : 0;
    this.taskStats.inProgressPercent =
      this.taskStats.total > 0
        ? Math.round((this.taskStats.inProgress / this.taskStats.total) * 100)
        : 0;
    this.taskStats.donePercent =
      this.taskStats.total > 0
        ? Math.round((this.taskStats.done / this.taskStats.total) * 100)
        : 0;
    this.taskStats.completionRate =
      this.taskStats.total > 0
        ? Math.round((this.taskStats.done / this.taskStats.total) * 100)
        : 0;
  }

  filterTasks() {
    let filtered = [...this.tasks];

    if (this.selectedCategory) {
      filtered = filtered.filter((t) => t.category === this.selectedCategory);
    }

    if (this.selectedStatus) {
      filtered = filtered.filter((t) => t.status === this.selectedStatus);
    }

    filtered.sort((a, b) => {
      if (this.sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      if (this.sortBy === 'category') {
        return a.category.localeCompare(b.category);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    this.filteredTasks = filtered;
  }

  onDrop(event: CdkDragDrop<TaskResponseDto[]>) {
    if (event.previousIndex !== event.currentIndex) {
      moveItemInArray(this.filteredTasks, event.previousIndex, event.currentIndex);
      console.log('Tasks reordered');
    }
  }

  updateTaskStatus(task: TaskResponseDto) {
    this.taskService.updateTask(task.id, { status: task.status }).subscribe({
      next: () => {
        this.loadTasks();
      },
      error: (err) => console.error('Error updating task:', err),
    });
  }

  editTask(task: TaskResponseDto) {
    this.editingTask = task;
    this.taskForm = {
      title: task.title,
      description: task.description || '',
      category: task.category,
      status: task.status,
    };
  }

  saveTask() {
    if (this.editingTask) {
      this.taskService.updateTask(this.editingTask.id, this.taskForm).subscribe({
        next: () => {
          this.closeModal();
          this.loadTasks();
        },
        error: (err) => console.error('Error updating task:', err),
      });
    } else {
      this.taskService.createTask(this.taskForm).subscribe({
        next: () => {
          this.closeModal();
          this.loadTasks();
        },
        error: (err) => console.error('Error creating task:', err),
      });
    }
  }

  deleteTask(id: string) {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(id).subscribe({
        next: () => this.loadTasks(),
        error: (err) => console.error('Error deleting task:', err),
      });
    }
  }

  closeModal() {
    this.showCreateModal = false;
    this.editingTask = null;
    this.taskForm = {
      title: '',
      description: '',
      category: '',
      status: TaskStatus.TODO,
    };
  }
}
