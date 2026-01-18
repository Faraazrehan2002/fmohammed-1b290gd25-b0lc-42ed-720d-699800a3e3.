export enum RoleType {
  OWNER = 'Owner',
  ADMIN = 'Admin',
  VIEWER = 'Viewer',
}

export interface IRole {
  id: string;
  name: RoleType;
  permissions: string[];
  createdAt: Date;
  updatedAt: Date;
}
