import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Req } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { Task } from '../../entities/task.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Request } from 'express';
import { User } from '../../entities/user.entity';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tasks')
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Owner', 'Admin', 'Viewer')
  @Get()
  getAll(@Req() req: Request): Promise<Task[] | null> {
    console.log('[RolesGuard]', req.user);
    return this.tasksService.findAll(req.user as User);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Owner', 'Admin')
  @Post()
  create(@Req() req: Request, @Body() task: Partial<Task>): Promise<Task | null> {
    console.log('[RolesGuard]', req.user);
    return this.tasksService.create(task, req.user as User);
  }

  // i added an extra api endpoint to save the task ordering in the backend (in case the user reorders them)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Owner', 'Admin')
  @Put('reorder')
  reorderTasks(@Body() tasks: { id: string; order: number }[],@Req() req: Request) {
    return this.tasksService.reorder(tasks, req.user as User);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Owner', 'Admin')
  @Put(':id')
  update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() task: Partial<Task>,
  ) {
    console.log('[RolesGuard]', req.user);
    return this.tasksService.update(id, task, req.user as User);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Owner', 'Admin')
  @Delete(':id')
  remove(@Req() req: Request, @Param('id') id: string) {
    console.log('[RolesGuard]', req.user);
    return this.tasksService.remove(id, req.user as User);
  }

  

}
