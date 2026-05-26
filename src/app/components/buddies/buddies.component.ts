import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-buddies',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="buddies-container">
      <h1>Workout Buddies</h1>
      <p>Connect with friends and share your fitness journey</p>
      <p class="note">Buddy system coming soon!</p>
    </div>
  `,
    styles: [`
    .buddies-container { padding: 2rem; max-width: 900px; margin: 0 auto; text-align: center; }
    .buddies-container h1 { color: var(--text-primary); margin-bottom: 1rem; }
    .note { color: var(--text-secondary); margin-top: 2rem; }
  `]
})
export class BuddiesComponent { }
