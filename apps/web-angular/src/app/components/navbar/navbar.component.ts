import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'vg-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="container nav-inner">
        <a routerLink="/" class="nav-brand">
          <span class="brand-icon">⬡</span>
          <span class="brand-name">Visual Git</span>
          <span class="brand-badge">MVP</span>
        </a>
        <div class="nav-links">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      height: 60px;
      background: var(--color-surface);
      border-bottom: 1px solid var(--color-border);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .nav-inner {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .nav-brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      color: var(--color-text-primary);
      font-weight: 600;
      font-size: 1rem;
    }
    .brand-icon { font-size: 1.3rem; color: var(--color-accent); }
    .brand-badge {
      font-size: 0.65rem;
      padding: 0.1rem 0.4rem;
      border-radius: 4px;
      background: var(--color-accent);
      color: #0d1117;
      font-weight: 700;
    }
    .nav-links {
      display: flex;
      gap: 1.5rem;
    }
    .nav-links a {
      color: var(--color-text-secondary);
      text-decoration: none;
      font-size: 0.9rem;
      transition: color 0.15s;
    }
    .nav-links a:hover, .nav-links a.active {
      color: var(--color-text-primary);
    }
  `],
})
export class NavbarComponent {}
