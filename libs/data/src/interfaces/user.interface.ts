export interface IUser {
  id: string;
  email: string;
  password: string;
  organizationId: string;
  roleId: string;
  createdAt: Date;
  updatedAt: Date;
}
