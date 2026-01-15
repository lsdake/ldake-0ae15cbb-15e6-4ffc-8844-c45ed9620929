import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { Task } from '../../core/models/task.model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html',
  styleUrls: ['../../../styles.css'],
})
export class TaskFormComponent implements OnChanges {
  @Input() task?: Task;
  @Output() save = new EventEmitter<Partial<Task>>();
  @Output() cancel = new EventEmitter<void>();

  taskForm: FormGroup;
  categories: string[] = [];
  categoryInput: string = '';

  constructor(private fb: FormBuilder) {
    this.taskForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
    });
  }

  ngOnChanges() {
    if (this.task) {
      this.taskForm.patchValue({
        title: this.task.title,
        description: this.task.description,
      });
      this.categories = this.task.categories ? [...this.task.categories] : [];
    } else {
      this.categories = [];
      this.taskForm.reset();
    }
    this.categoryInput = '';
  }

  submit() {
    if (this.taskForm.valid) {
      this.save.emit({
        ...this.taskForm.value,
        categories: this.categories,
      });
    }
  }

  addCategory(event: KeyboardEvent) {
    const value = this.categoryInput.trim();
    if ((event.key === 'Enter' || event.key === ',') && value) {
      event.preventDefault();
      if (!this.categories.includes(value)) {
        this.categories.push(value);
      }
      this.categoryInput = '';
    }
  }

  removeCategory(cat: string) {
    this.categories = this.categories.filter(c => c !== cat);
  }
}
