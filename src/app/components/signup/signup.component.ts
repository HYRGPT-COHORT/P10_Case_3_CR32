import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule, } from '@angular/router';
import{ UserService } from '../../services/user.service';
 
 
@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css'],
})
export class SignupComponent {
  roles = [
    { label: 'Project Owner', value: 'PROJECT_OWNER' },
    { label: 'Assignee', value: 'ASSIGNEE' },
  ];
 
  signupForm: FormGroup;
 
  constructor(private fb: FormBuilder, private userService: UserService,private router: Router) {
    this.signupForm = this.fb.group({
      name: ['', [Validators.required, Validators.pattern(/^(?=.*[A-Za-z])[A-Za-z ]+$/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]+$/)]],
      role: ['', [Validators.required]],
      profile: ['', [Validators.required, Validators.pattern('(https?:\\/\\/.*\\.(?:png|jpg|jpeg|gif))')]], 
    });
  }
 
  showError(controlName: string): boolean {
    const c = this.signupForm.get(controlName);
    return !!c && c.invalid && (c.touched || c.dirty);
  }
 //submit form
  onSubmit(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }
    const formData = this.signupForm.value;
    this.userService.signup(formData).subscribe({
      next: (response) => {
        console.log('Signup successful:', response);
        alert('User added successfully!');
        this.router.navigate(['/login']);
      },
      error:(error) =>{
        console.error('Signup failed:', error);
        if(error.status === 400){
          alert('Email already exists. Please use a different email.');
        }else{
          alert("Something went wrong. Please try again later.");
        }
      }
    });
  }
}
 