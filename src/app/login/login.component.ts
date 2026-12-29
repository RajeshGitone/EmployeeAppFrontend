import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username = '';
  password = '';
  error = '';
  isSubmitting = false;
  loginSuccess = false;

  constructor(private auth: AuthService, private router: Router) {}

  onLogin(): void {
    if (this.isSubmitting || !this.username.trim() || !this.password) {
      return;
    }

    this.error = '';
    this.isSubmitting = true;

    this.auth.login({ username: this.username, password: this.password })
      .subscribe({
        next: () => {
          this.loginSuccess = true;
          window.setTimeout(() => {
            void this.router.navigate(['/employees']);
          }, 1200);
        },
        error: () => {
          this.isSubmitting = false;
          this.error = 'Invalid username or password';
        }
      });
  }
}