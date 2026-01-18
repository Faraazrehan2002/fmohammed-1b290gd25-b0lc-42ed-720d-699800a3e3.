import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div class="w-full max-w-md space-y-8 animate-in">
        <!-- Logo and Header -->
        <div class="text-center">
          <div class="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-2xl shadow-indigo-500/50 mb-6">
            <svg class="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h2 class="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-2">
            Welcome to TaskFlow
          </h2>
          <p class="text-sm text-gray-600 dark:text-gray-400">Sign in to your account to continue</p>
        </div>

        <!-- Login Form -->
        <div class="rounded-2xl bg-white dark:bg-gray-800 shadow-2xl border border-gray-200 dark:border-gray-700 p-8">
          <form class="space-y-6" (ngSubmit)="onSubmit()">
            <div class="space-y-5">
              <div>
                <label for="email" class="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  [(ngModel)]="email"
                  class="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 transition-all focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-500 dark:focus:border-indigo-400"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label for="password" class="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  [(ngModel)]="password"
                  class="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 transition-all focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-500 dark:focus:border-indigo-400"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <div *ngIf="error" class="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4">
              <div class="flex items-center gap-2">
                <svg class="h-5 w-5 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p class="text-sm font-medium text-red-800 dark:text-red-300">{{ error }}</p>
              </div>
            </div>

            <button
              type="submit"
              [disabled]="loading"
              class="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/50 transition-all hover:from-indigo-500 hover:to-purple-500 hover:shadow-xl hover:shadow-indigo-500/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-lg"
            >
              <span *ngIf="!loading" class="flex items-center justify-center gap-2">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                Sign in
              </span>
              <span *ngIf="loading" class="flex items-center justify-center gap-2">
                <svg class="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Signing in...
              </span>
            </button>
          </form>
        </div>

        <!-- Test Accounts -->
        <div class="rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
          <p class="mb-4 text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <svg class="h-5 w-5 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Test Accounts
          </p>
          <div class="space-y-3 text-xs">
            <div class="flex items-center justify-between rounded-lg bg-white dark:bg-gray-700 px-3 py-2 border border-gray-200 dark:border-gray-600">
              <span class="font-mono text-gray-700 dark:text-gray-300">owner@example.com</span>
              <span class="text-gray-400">/</span>
              <span class="font-mono text-gray-700 dark:text-gray-300">password123</span>
            </div>
            <div class="flex items-center justify-between rounded-lg bg-white dark:bg-gray-700 px-3 py-2 border border-gray-200 dark:border-gray-600">
              <span class="font-mono text-gray-700 dark:text-gray-300">admin@example.com</span>
              <span class="text-gray-400">/</span>
              <span class="font-mono text-gray-700 dark:text-gray-300">password123</span>
            </div>
            <div class="flex items-center justify-between rounded-lg bg-white dark:bg-gray-700 px-3 py-2 border border-gray-200 dark:border-gray-600">
              <span class="font-mono text-gray-700 dark:text-gray-300">viewer@example.com</span>
              <span class="text-gray-400">/</span>
              <span class="font-mono text-gray-700 dark:text-gray-300">password123</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  email = '';
  password = '';
  loading = false;
  error = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit() {
    this.loading = true;
    this.error = '';

    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.error = err.error?.message || 'Login failed';
        this.loading = false;
      },
    });
  }
}
