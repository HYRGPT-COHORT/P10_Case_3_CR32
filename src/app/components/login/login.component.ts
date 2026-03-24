import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  // Form model
  model = {
    email: '',
    password: ''
  };
  errorMessage = '';

  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  // Submit login form
  onSubmit(form: NgForm) {
    if (form.invalid) return;
    this.errorMessage = '';

    this.userService.login(this.model.email, this.model.password).subscribe({
      next: (res) => {
        console.log('Login success:', res);
        localStorage.setItem('user', JSON.stringify(res));

        alert('Login successful');
        if (res.role === 'PROJECT_OWNER') {
          this.router.navigate(['/owner-dashboard']);
        } else if (res.role === 'ASSIGNEE') {
          this.router.navigate(['/assignee-dashboard']);
        } else {
          this.router.navigate(['/login']);
        }
      },

      error: (err) => {
        console.error('Login failed:', err);

        if (err.status === 401) {
          this.errorMessage = 'Invalid email or password';
        } else {
          this.errorMessage = 'Something went wrong. Please try again later.';
        }
      }
    });
  }
}