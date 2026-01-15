import { Component, OnInit } from '@angular/core';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { TasksService } from '../../core/services/tasks.service';
import { Task } from '../../core/models/task.model';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';
import { Role } from '../../../../../../libs/data/src/enums/role.enum';

@Component({
  selector: 'app-tasks',
  templateUrl: './tasks.component.html',
})
export class TasksComponent implements OnInit {
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  currentUser!: User | null;
  showForm = false;
  selectedTask?: Task;

  allCategories: string[] = [];
  selectedCategories: string[] = [];
  searchQuery = '';

  constructor(
    private tasksService: TasksService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadTasks();
  }

  loadTasks() {
    this.tasksService.getAll().subscribe({
      next: (tasks) => {
        this.tasks = tasks.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        this.updateAllCategories();
        this.applyFilters();


        const categoriesSet = new Set<string>();
        this.tasks.forEach(task =>
          task.categories?.forEach(cat => categoriesSet.add(cat))
        );
        this.allCategories = Array.from(categoriesSet).sort();

        this.applyFilters();
      },
      error: (err) => console.error(err),
    });
  }

  canCreateTask(): boolean {
    return this.currentUser
      ? this.currentUser.roles.includes(Role.OWNER) ||
        this.currentUser.roles.includes(Role.ADMIN)
      : false;
  }

  openCreateForm() {
    this.selectedTask = undefined;
    this.showForm = true;
  }

  openEditForm(task: Task) {
    this.selectedTask = task;
    this.showForm = true;
  }

  closeForm() {
    this.showForm = false;
    this.selectedTask = undefined;
  }

  onSave(taskData: Partial<Task>) {
    if (this.selectedTask) {
      this.tasksService.update(this.selectedTask.id, taskData).subscribe({
        next: (updated) => {
          const index = this.tasks.findIndex(t => t.id === updated.id);
          this.tasks[index] = updated;
          this.loadTasks();
          this.closeForm();
        },
        error: (err) => console.error(err),
      });
    }
    
    else {
      const maxOrder = Math.max(...this.tasks.map(t => t.order ?? 0), -1);
      taskData.order = maxOrder + 1;

      this.tasksService.create(taskData).subscribe({
        next: () => {
          this.loadTasks();
          this.closeForm();
        },
        error: (err) => console.error(err),
      });
    }
  }

  deleteTask(taskId: string) {
    this.tasksService.delete(taskId).subscribe({
      next: () => {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.updateAllCategories();
        this.applyFilters();

      },
      error: (err) => console.error(err),
    });
  }


  // filtering logic
  toggleFilterCategory(cat: string, event: any) {
    if (event.target.checked) {
      this.selectedCategories.push(cat);
    } else {
      this.selectedCategories = this.selectedCategories.filter(c => c !== cat);
    }
    this.applyFilters();
  }

  applyFilters() {
    this.filteredTasks = this.tasks.filter(task => {
      const matchesCategory = this.selectedCategories.length
        ? this.selectedCategories.some(cat =>
            task.categories?.includes(cat)
          )
        : true;

      const matchesSearch = task.title
        .toLowerCase()
        .includes(this.searchQuery.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }

  updateAllCategories() {
    const categoriesSet = new Set<string>();
    this.tasks.forEach(task =>
      task.categories?.forEach(cat => categoriesSet.add(cat))
    );
    this.allCategories = Array.from(categoriesSet).sort();

    this.selectedCategories = this.selectedCategories.filter(cat =>
      this.allCategories.includes(cat)
    );
  }

  onDrop(event: CdkDragDrop<Task[]>) {
    // if list is filtered dont allow drag/drop
    if (this.isFilteringActive) {
      return;
    }

    // otherwise its allowed
    moveItemInArray(
      this.filteredTasks,
      event.previousIndex,
      event.currentIndex
    );

    this.filteredTasks.forEach((task, index) => {
      task.order = index;
    });

    this.tasks = [...this.filteredTasks];

    // save new ordering to the backend
    this.tasksService.updateTaskOrder(this.filteredTasks).subscribe({
      error: err => console.error('Failed to persist task order', err),
    });
  }

  // only allow resorting when the list is not filtered
  get isFilteringActive(): boolean {
    return (
      this.selectedCategories.length > 0 ||
      this.searchQuery.trim().length > 0
    );
  }

}
