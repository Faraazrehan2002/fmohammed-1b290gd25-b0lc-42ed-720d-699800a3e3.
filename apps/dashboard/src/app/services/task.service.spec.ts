import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { CreateTaskDto, UpdateTaskDto, TaskResponseDto, TaskStatus } from '@taskmgmt/data';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskService],
    });

    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('createTask', () => {
    it('should create a task', (done) => {
      const createTaskDto: CreateTaskDto = {
        title: 'Test Task',
        description: 'Test Description',
        category: 'Work',
        status: TaskStatus.TODO,
      };

      const taskResponse: TaskResponseDto = {
        id: 'task-id',
        ...createTaskDto,
        organizationId: 'org-id',
        createdById: 'user-id',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      service.createTask(createTaskDto).subscribe({
        next: (task) => {
          expect(task).toEqual(taskResponse);
          done();
        },
      });

      const req = httpMock.expectOne('http://localhost:3000/api/tasks');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(createTaskDto);
      req.flush(taskResponse);
    });
  });

  describe('getTasks', () => {
    it('should get all tasks', (done) => {
      const tasks: TaskResponseDto[] = [
        {
          id: 'task-1',
          title: 'Task 1',
          description: 'Description',
          category: 'Work',
          status: TaskStatus.TODO,
          organizationId: 'org-id',
          createdById: 'user-id',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'task-2',
          title: 'Task 2',
          description: 'Description',
          category: 'Personal',
          status: TaskStatus.IN_PROGRESS,
          organizationId: 'org-id',
          createdById: 'user-id',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      service.getTasks().subscribe({
        next: (result) => {
          expect(result).toEqual(tasks);
          done();
        },
      });

      const req = httpMock.expectOne('http://localhost:3000/api/tasks');
      expect(req.request.method).toBe('GET');
      req.flush(tasks);
    });
  });

  describe('updateTask', () => {
    it('should update a task', (done) => {
      const updateTaskDto: UpdateTaskDto = {
        title: 'Updated Task',
        status: TaskStatus.IN_PROGRESS,
      };

      const updatedTask: TaskResponseDto = {
        id: 'task-id',
        title: 'Updated Task',
        description: 'Description',
        category: 'Work',
        status: TaskStatus.IN_PROGRESS,
        organizationId: 'org-id',
        createdById: 'user-id',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      service.updateTask('task-id', updateTaskDto).subscribe({
        next: (task) => {
          expect(task).toEqual(updatedTask);
          done();
        },
      });

      const req = httpMock.expectOne('http://localhost:3000/api/tasks/task-id');
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateTaskDto);
      req.flush(updatedTask);
    });
  });

  describe('deleteTask', () => {
    it('should delete a task', (done) => {
      service.deleteTask('task-id').subscribe({
        next: () => {
          done();
        },
      });

      const req = httpMock.expectOne('http://localhost:3000/api/tasks/task-id');
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });
});
