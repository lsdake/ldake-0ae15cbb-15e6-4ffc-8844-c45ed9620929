import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DragDropModule } from '@angular/cdk/drag-drop';

import { TasksComponent } from './tasks.component';
import { TaskFormComponent } from './task-form.component';
import { TaskItemComponent } from './task-item.component';

@NgModule({
  declarations: [
    TasksComponent,
    TaskFormComponent,
    TaskItemComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DragDropModule
  ],
  exports: [TasksComponent, TaskFormComponent, TaskItemComponent] // export only if used outside
})
export class TasksModule {}
