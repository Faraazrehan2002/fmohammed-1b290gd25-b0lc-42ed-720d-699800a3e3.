import { TaskStatus } from '../interfaces/task.interface';

export interface CreateTaskDto {
  title: string;
  description?: string;
  category: string;
  status?: TaskStatus;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: TaskStatus;
  category?: string;
}

export interface TaskResponseDto {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  category: string;
  organizationId: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}
