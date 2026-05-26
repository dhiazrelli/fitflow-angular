import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { WorkoutService } from '../../services/workout.service';

@Component({
    selector: 'app-new-workout',
    standalone: true,
    imports: [FormsModule, CommonModule],
    templateUrl: './new-workout.component.html',
    styleUrl: './new-workout.component.css'
})
export class NewWorkoutComponent {
    protected readonly Date = Date;
    private workoutService = inject(WorkoutService);
    private router = inject(Router);

    exercises: any[] = [
        { name: '', muscleGroup: '', sets: [{ reps: 0, weight: 0 }] }
    ];

    addExercise() {
        this.exercises.push({ name: '', muscleGroup: '', sets: [{ reps: 0, weight: 0 }] });
    }

    removeExercise(index: number) {
        this.exercises.splice(index, 1);
    }

    addSet(exerciseIndex: number) {
        this.exercises[exerciseIndex].sets.push({ reps: 0, weight: 0 });
    }

    removeSet(exerciseIndex: number, setIndex: number) {
        this.exercises[exerciseIndex].sets.splice(setIndex, 1);
    }

    submit(form: any) {
        if (form.invalid) return;

        const workout = {
            date: form.value.date,
            type: form.value.type,
            duration: Number(form.value.duration),
            exercises: this.exercises.filter(e => e.name), // Only include exercises with names
            notes: form.value.notes || ''
        };

        this.workoutService.addWorkout(workout);
        this.router.navigate(['/workouts']);
    }
}
