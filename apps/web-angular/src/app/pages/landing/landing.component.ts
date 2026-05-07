import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'vg-landing',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="landing">
      <!-- Hero -->
      <section class="hero">
        <div class="container hero-inner">
          <div class="hero-tag">Open MVP · Phase 1</div>
          <h1 class="hero-title">
            Version control<br />
            <span class="hero-accent">for creative teams.</span>
          </h1>
          <p class="hero-sub">
            Save a snapshot of your project with one click.<br />
            Go back in time. No Git. No complexity.
          </p>
          <div class="hero-actions">
            <a routerLink="/dashboard" class="btn btn-primary btn-lg">Open Dashboard →</a>
            <a href="https://github.com" target="_blank" rel="noopener" class="btn btn-secondary btn-lg">
              View on GitHub
            </a>
          </div>
        </div>
      </section>

      <!-- Features -->
      <section class="features">
        <div class="container">
          <h2 class="section-title">Everything you need. Nothing you don't.</h2>
          <div class="features-grid">
            @for (f of features; track f.title) {
              <div class="feature-card card">
                <div class="feature-icon">{{ f.icon }}</div>
                <h3>{{ f.title }}</h3>
                <p>{{ f.description }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Roadmap preview -->
      <section class="roadmap-preview">
        <div class="container">
          <h2 class="section-title">Built to grow.</h2>
          <p class="text-secondary" style="margin-bottom: 2rem">
            Visual Git starts with snapshots and evolves into a full visual collaboration platform.
          </p>
          <div class="phases">
            @for (phase of phases; track phase.label) {
              <div class="phase" [class.active]="phase.active">
                <span class="phase-label">{{ phase.label }}</span>
                <span class="phase-desc">{{ phase.desc }}</span>
              </div>
            }
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .hero {
      padding: 7rem 0 5rem;
      text-align: center;
      background: radial-gradient(ellipse 80% 50% at 50% -10%, rgba(88,166,255,0.12), transparent);
    }
    .hero-tag {
      display: inline-block;
      padding: 0.3rem 0.8rem;
      border: 1px solid var(--color-accent);
      border-radius: 100px;
      color: var(--color-accent);
      font-size: 0.8rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
      letter-spacing: 0.05em;
    }
    .hero-title {
      font-size: clamp(2.5rem, 6vw, 4rem);
      font-weight: 700;
      line-height: 1.15;
      margin-bottom: 1.25rem;
    }
    .hero-accent { color: var(--color-accent); }
    .hero-sub {
      font-size: 1.15rem;
      color: var(--color-text-secondary);
      margin-bottom: 2.5rem;
      line-height: 1.7;
    }
    .hero-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }
    .btn-lg { padding: 0.75rem 1.8rem; font-size: 1rem; border-radius: var(--radius-md); }

    .features { padding: 5rem 0; }
    .section-title {
      font-size: 1.8rem;
      font-weight: 700;
      text-align: center;
      margin-bottom: 2.5rem;
    }
    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.25rem;
    }
    .feature-card { text-align: center; }
    .feature-icon { font-size: 2rem; margin-bottom: 0.75rem; }
    .feature-card h3 { font-size: 1rem; font-weight: 600; margin-bottom: 0.5rem; }
    .feature-card p { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.6; }

    .roadmap-preview { padding: 5rem 0; border-top: 1px solid var(--color-border); }
    .phases {
      display: flex;
      gap: 0;
      overflow-x: auto;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
    }
    .phase {
      flex: 1;
      min-width: 120px;
      padding: 1rem;
      text-align: center;
      border-right: 1px solid var(--color-border);
      opacity: 0.45;
    }
    .phase:last-child { border-right: none; }
    .phase.active { opacity: 1; background: var(--color-surface-raised); }
    .phase-label {
      display: block;
      font-size: 0.7rem;
      font-weight: 700;
      color: var(--color-accent);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: 0.3rem;
    }
    .phase-desc { font-size: 0.8rem; color: var(--color-text-secondary); }
  `],
})
export class LandingComponent {
  readonly features = [
    { icon: '📸', title: 'Save a Snapshot', description: 'Capture the full state of your project in one click. No setup, no staging, no conflict.' },
    { icon: '⏪', title: 'Restore Anytime', description: 'Go back to any past version instantly. Your history is always intact.' },
    { icon: '📋', title: 'Visual History', description: 'Browse a clean timeline of every saved version with messages and timestamps.' },
    { icon: '☁️', title: 'Google Drive Sync', description: 'Phase 2: your snapshots live in your own Google Drive. Full ownership.' },
    { icon: '🌿', title: 'Branches', description: 'Phase 4: explore multiple ideas in parallel without risk.' },
    { icon: '👁️', title: 'Visual Diff', description: 'Phase 5: see exactly what changed between any two versions.' },
  ];

  readonly phases = [
    { label: 'Phase 1', desc: 'Snapshots', active: true },
    { label: 'Phase 2', desc: 'Drive Sync', active: false },
    { label: 'Phase 3', desc: 'Teams', active: false },
    { label: 'Phase 4', desc: 'Branches', active: false },
    { label: 'Phase 5', desc: 'Visual Diff', active: false },
    { label: 'Phase 6', desc: 'Merges', active: false },
    { label: 'Phase 7', desc: 'Media', active: false },
  ];
}
