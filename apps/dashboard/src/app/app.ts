import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ThemeService } from './services/theme.service';

@Component({
  imports: [RouterModule],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  title = 'Task Management Dashboard';

  constructor(private themeService: ThemeService) {}

  ngOnInit() {
    // Ensure theme is applied on app init
    this.themeService.setTheme(this.themeService.getCurrentTheme());
  }
}
