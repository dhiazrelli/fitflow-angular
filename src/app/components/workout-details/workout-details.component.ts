import { Component, inject, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { WorkoutService } from '../../services/workout.service';

@Component({
  selector: 'app-workout-details',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="details-container">
      @if (workout) {
        <h1>{{ workout.type | titlecase }} Workout</h1>
        <p><strong>Date:</strong> {{ workout.date | date }}</p>
        <p><strong>Duration:</strong> {{ workout.duration }} minutes</p>
        
        <h2>Exercises</h2>
        @for (exercise of workout.exercises; track $index) {
          <div class="exercise">
            <h3>{{ exercise.name }} ({{ exercise.muscleGroup }})</h3>
            @for (set of exercise.sets; track $index) {
              <p>Set {{ $index + 1 }}: {{ set.reps }} reps @ {{ set.weight }}kg</p>
            }
          </div>
        }
        
        @if (workout.notes) {
          <p><strong>Notes:</strong> {{ workout.notes }}</p>
        }
        
        <button (click)="router.navigate(['/workouts'])" class="btn-secondary">Back to Workouts</button>
      } @else {
        <p>Workout not found</p>
      }
    </div>
  `,
  styles: [`
    .details-container { padding: 2rem; max-width: 800px; margin: 0 auto; }
    .exercise { margin: 1.5rem 0; padding: 1rem; background: var(--card-background); border-radius: var(--border-radius-md); }
  `]
})
export class WorkoutDetailsComponent implements OnInit {
  private workoutService = inject(WorkoutService);
  private route = inject(ActivatedRoute);
  router = inject(Router);
  workout: any;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.workout = this.workoutService.getWorkoutById(Number(id));
    }
  }
}
