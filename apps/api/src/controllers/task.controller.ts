import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
  Ip,
} from '@nestjs/common';
import { TaskService } from '../services/task.service';
import { AuditService } from '../services/audit.service';
import { JwtAuthGuard, RbacGuard } from '@taskmgmt/auth';
import { RequirePermissions } from '@taskmgmt/auth';
import { Permission } from '@taskmgmt/data';
import { CreateTaskDto, UpdateTaskDto } from '@taskmgmt/data';
import { UserPayload } from '@taskmgmt/auth';

@Controller('tasks')
@UseGuards(JwtAuthGuard, RbacGuard)
export class TaskController {
  constructor(
    private taskService: TaskService,
    private auditService: AuditService,
  ) {}

  @Post()
  @RequirePermissions(Permission.TASK_CREATE)
  async create(
    @Body() createTaskDto: CreateTaskDto,
    @Request() req: any,
    @Ip() ip: string,
  ) {
    const user: UserPayload = req.user;
    const task = await this.taskService.create(createTaskDto, user);
    await this.auditService.log(
      user.id,
      'CREATE',
      'Task',
      task.id,
      JSON.stringify(createTaskDto),
      ip,
    );
    return task;
  }

  @Get()
  @RequirePermissions(Permission.TASK_READ)
  async findAll(@Request() req: any) {
    const user: UserPayload = req.user;
    return this.taskService.findAll(user);
  }

  @Get(':id')
  @RequirePermissions(Permission.TASK_READ)
  async findOne(@Param('id') id: string, @Request() req: any) {
    const user: UserPayload = req.user;
    return this.taskService.findOne(id, user);
  }

  @Put(':id')
  @RequirePermissions(Permission.TASK_UPDATE)
  async update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @Request() req: any,
    @Ip() ip: string,
  ) {
    const user: UserPayload = req.user;
    const task = await this.taskService.update(id, updateTaskDto, user);
    await this.auditService.log(
      user.id,
      'UPDATE',
      'Task',
      id,
      JSON.stringify(updateTaskDto),
      ip,
    );
    return task;
  }

  @Delete(':id')
  @RequirePermissions(Permission.TASK_DELETE)
  async remove(
    @Param('id') id: string,
    @Request() req: any,
    @Ip() ip: string,
  ) {
    const user: UserPayload = req.user;
    await this.taskService.remove(id, user);
    await this.auditService.log(user.id, 'DELETE', 'Task', id, null, ip);
    return { message: 'Task deleted successfully' };
  }
}
