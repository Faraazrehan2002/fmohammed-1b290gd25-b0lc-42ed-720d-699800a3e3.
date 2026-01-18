export enum Permission {
  TASK_CREATE = 'task:create',
  TASK_READ = 'task:read',
  TASK_UPDATE = 'task:update',
  TASK_DELETE = 'task:delete',
  AUDIT_READ = 'audit:read',
}

export interface IPermission {
  id: string;
  name: Permission;
  description: string;
}
