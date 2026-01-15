import { User } from './user.model';

export interface Task {
  id: string;
  title: string;
  description?: string;
  createdBy: User;
  organizationId: string;
  categories: string[];
  order: number;
}
