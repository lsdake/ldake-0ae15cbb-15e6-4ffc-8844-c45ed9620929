export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Viewer';
  orgId: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  ownerId: string;
  orgId: string;
}

export * from './enums/role.enum';
export * from './enums/permission.enum';
