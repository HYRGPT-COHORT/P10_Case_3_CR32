import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectService } from '../../../services/project.service';

@Component({
  selector: 'app-create-project',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-project.component.html',
  styleUrls: ['./create-project.component.css']
})
export class CreateProjectComponent implements OnInit {
  
  @Output() projectCreated = new EventEmitter<void>();
  @Output() cancelClicked = new EventEmitter<void>();

  projectForm!: FormGroup;
  user: any;
  isSubmitting = false;
  errorMessage = '';
  successMessage = '';
  today: string;
  minEndDate: string;

  constructor(
    private fb: FormBuilder,
    private projectService: ProjectService
  ) {
    this.today = new Date().toISOString().split('T')[0];
    this.minEndDate = this.today;
    this.createForm();
  }

  ngOnInit() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      this.user = JSON.parse(userStr);
      console.log('User loaded in CreateProject:', this.user);
    } else {
      console.error('No user found in localStorage');
      this.errorMessage = 'User session not found. Please login again.';
    }
  }

  createForm() {
    this.projectForm = this.fb.group({
      projectName: ['', [
        Validators.required,
        Validators.maxLength(150),
        Validators.pattern(/^[a-zA-Z0-9\s\-\/\|\.\,]+$/)
      ]],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required]
    }, { 
      validators: this.checkDates 
    });

    this.projectForm.get('startDate')?.valueChanges.subscribe(startDate => {
      if (startDate) {
        this.minEndDate = startDate;
        this.projectForm.get('endDate')?.updateValueAndValidity();
      }
    });
  }

  checkDates(formGroup: FormGroup) {
    const start = formGroup.get('startDate')?.value;
    const end = formGroup.get('endDate')?.value;

    if (start && end && new Date(end) < new Date(start)) {
      formGroup.get('endDate')?.setErrors({ dateRange: true });
      return { dateRange: true };
    }
    return null;
  }

  get projectName() {
    return this.projectForm.get('projectName');
  }

  get startDate() {
    return this.projectForm.get('startDate');
  }

  get endDate() {
    return this.projectForm.get('endDate');
  }

  onSubmit() {
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }
    
    const owner = Number(this.user?.userId ?? this.user?.id);
    if (!Number.isFinite(owner) || owner <= 0) {
    this.errorMessage = 'User information missing. Please login again.';
    return;
}

const projectData = {
  projectName: this.projectForm.value.projectName.trim(),
  startDate: this.projectForm.value.startDate,
  endDate: this.projectForm.value.endDate,
  projectOwner: owner  
};



    console.log('Submitting project data:', projectData);

    this.projectService.createProject(projectData).subscribe({
      next: (response) => {
        console.log('Project created successfully:', response);
        this.successMessage = 'Project created successfully!';
        this.isSubmitting = false;
        this.projectCreated.emit();
        this.projectForm.reset();
      },
      error: (error) => {
        console.error('Error creating project:', error);
        this.errorMessage = error.error?.message || 'Failed to create project. Please try again.';
        this.isSubmitting = false;
      }
    });
  }

  onReset() {
    this.projectForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
    this.minEndDate = this.today;
  }

  onCancel() {
    this.cancelClicked.emit();
  }
}
