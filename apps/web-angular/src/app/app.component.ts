import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';

@Component({
  selector: 'vg-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <vg-navbar />
    <main>
      <router-outlet />
    </main>
  `,
  styles: [`
    main {
      min-height: calc(100vh - 60px);
    }
  `],
})
export class AppComponent {}
