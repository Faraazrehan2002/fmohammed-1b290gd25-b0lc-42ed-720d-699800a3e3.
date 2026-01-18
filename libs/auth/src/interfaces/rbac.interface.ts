import { Permission } from '@taskmgmt/data';

export interface UserPayload {
  id: string;
  email: string;
  roleId: string;
  organizationId: string;
  roleName: string;
  permissions: Permission[];
}

export interface AccessControlContext {
  user: UserPayload;
  resourceOrganizationId?: string;
  resourceCreatedById?: string;
}
