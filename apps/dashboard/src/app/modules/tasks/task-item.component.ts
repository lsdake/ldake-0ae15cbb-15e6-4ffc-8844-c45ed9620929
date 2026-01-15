import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Task } from '../../core/models/task.model';
import { Role } from '/home/laury/repos/turbovets-fullstack/ldake-test/libs/data/src/enums/role.enum';
import { User } from '../../core/models/user.model';

@Component({
  selector: 'app-task-item',
  templateUrl: 'task-item.component.html',
})
export class TaskItemComponent {
  @Input() task!: Task;
  @Input() currentUser!: User;

  @Output() edit = new EventEmitter<Task>();
  @Output() delete = new EventEmitter<string>();

  canEditOrDelete(): boolean {
    return (
      this.currentUser.roles.includes(Role.OWNER) ||
      this.currentUser.roles.includes(Role.ADMIN) ||
      this.task.createdBy.id === this.currentUser.id
    );
  }
}
