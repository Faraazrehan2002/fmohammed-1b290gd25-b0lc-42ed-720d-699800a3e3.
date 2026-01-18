import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Initialize dark mode before Angular bootstraps
if (typeof document !== 'undefined') {
  const storedTheme = localStorage.getItem('theme');
  const html = document.documentElement;
  if (storedTheme === 'dark') {
    html.classList.add('dark');
  } else {
    html.classList.remove('dark');
  }
}

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
