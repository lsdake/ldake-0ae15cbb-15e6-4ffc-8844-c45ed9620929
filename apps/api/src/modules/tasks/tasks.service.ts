import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from '../../entities/task.entity';
import { User } from '../../entities/user.entity';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly tasksRepo: Repository<Task>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    private readonly auditService: AuditService, // inject AuditService
  ) {}

  private async getDbUser(user: User): Promise<User> {
    const dbUser = await this.usersRepo.findOne({
      where: { id: user.id },
      relations: ['roles', 'organization'],
    });
    if (!dbUser) throw new ForbiddenException('User not found');
    return dbUser;
  }

  async findAll(user: User): Promise<Task[]> {
    const dbUser = await this.getDbUser(user);
    return this.tasksRepo.find({
      where: { organization: { id: dbUser.organization.id } },
      relations: ['createdBy', 'organization'],
      order: { order: 'ASC' },
    });
  }

  async findById(id: string, user: User): Promise<Task> {
    const dbUser = await this.getDbUser(user);
    const task = await this.tasksRepo.findOne({
      where: { id, organization: { id: dbUser.organization.id } },
      relations: ['createdBy', 'organization'],
    });
    if (!task) throw new NotFoundException('Task not found or access denied');
    return task;
  }
  
  async create(taskData: Partial<Task>, user: User): Promise<Task> {
    const dbUser = await this.getDbUser(user);
    const roles = dbUser.roles.map(r => r.name);
    if (!roles.includes('Owner') && !roles.includes('Admin')) {
      throw new ForbiddenException('You do not have permission to create tasks');
    }

    const newTask = this.tasksRepo.create({
      ...taskData,
      createdBy: dbUser,
      organization: dbUser.organization,
    });

    const saved = await this.tasksRepo.save(newTask);

    // log the action
    await this.auditService.logAction(dbUser, 'CREATE_TASK', { taskId: saved.id, title: saved.title });


    return saved;
  }

  async update(id: string, taskData: Partial<Task>, user: User): Promise<Task> {
    const dbUser = await this.getDbUser(user);
    const task = await this.tasksRepo.findOne({
      where: { id, organization: { id: dbUser.organization.id } },
      relations: ['createdBy', 'organization'],
    });
    if (!task) throw new NotFoundException('Task not found or access denied');

    const roles = dbUser.roles.map(r => r.name);
    if (!roles.includes('Owner') && !roles.includes('Admin') && task.createdBy.id !== dbUser.id) {
      throw new ForbiddenException('You do not have permission to update this task');
    }

    const oldData = { ...task }; // for audit

    if (taskData.title !== undefined) task.title = taskData.title;
    if (taskData.description !== undefined) task.description = taskData.description;
    if ('categories' in taskData) task.categories = taskData.categories ?? [];

    const updated = await this.tasksRepo.save(task);

    await this.auditService.logAction(dbUser, 'UPDATE_TASK', {
      taskId: updated.id,
      before: oldData,
      after: updated,
    });

    return updated;
  }

  async remove(id: string, user: User): Promise<{ deleted: boolean }> {
    const dbUser = await this.getDbUser(user);
    const task = await this.tasksRepo.findOne({
      where: { id, organization: { id: dbUser.organization.id } },
      relations: ['createdBy', 'organization'],
    });
    if (!task) throw new NotFoundException('Task not found or access denied');

    const roles = dbUser.roles.map(r => r.name);
    if (!roles.includes('Owner') && task.createdBy.id !== dbUser.id) {
      throw new ForbiddenException('You do not have permission to delete this task');
    }

    await this.tasksRepo.remove(task);

    await this.auditService.logAction(dbUser, 'DELETE_TASK', {
      taskId: task.id,
      title: task.title,
    });

    return { deleted: true };
  }

  async reorder(reordered: { id: string; order: number }[], user: User): Promise<void> {
    const dbUser = await this.getDbUser(user);
    for (const item of reordered) {
      await this.tasksRepo.update(
        { id: item.id, organization: { id: dbUser.organization.id } },
        { order: item.order }
      );
    }

    await this.auditService.logAction(dbUser, 'REORDER_TASKS', { order: reordered });
  }
}











