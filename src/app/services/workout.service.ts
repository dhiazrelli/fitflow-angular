import { inject, Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Workout } from '../models/workout.model';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class WorkoutService {
    private http = inject(HttpClient);
    private authService = inject(AuthService);

    workouts = signal<Workout[]>([]);

    // Computed signals for stats
    totalWorkouts = computed(() => this.workouts().length);

    weeklyWorkouts = computed(() => {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        return this.workouts().filter(w =>
            new Date(w.date) >= oneWeekAgo
        ).length;
    });

    personalRecords = computed(() => {
        const prs: { [exercise: string]: number } = {};
        this.workouts().forEach(workout => {
            workout.exercises.forEach(exercise => {
                exercise.sets.forEach(set => {
                    const currentPR = prs[exercise.name] || 0;
                    if (set.weight > currentPR) {
                        prs[exercise.name] = set.weight;
                    }
                });
            });
        });
        return prs;
    });

    private get storageKey(): string {
        const user = this.authService.getCurrentUser();
        return `fitflow_workouts_${user?.id || 'guest'}`;
    }

    constructor() {
        this.loadWorkouts();
    }

    private loadWorkouts(): void {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            this.workouts.set(JSON.parse(stored));
        }
    }

    private saveWorkouts(): void {
        localStorage.setItem(this.storageKey, JSON.stringify(this.workouts()));
    }

    addWorkout(workout: Omit<Workout, 'id' | 'userId' | 'createdAt'>): void {
        const user = this.authService.getCurrentUser();
        if (!user) return;

        const newWorkout: Workout = {
            ...workout,
            id: Date.now(),
            userId: user.id,
            createdAt: new Date().toISOString()
        };

        this.workouts.update(workouts => [...workouts, newWorkout]);
        this.saveWorkouts();
    }

    getWorkoutById(id: number): Workout | undefined {
        return this.workouts().find(w => w.id === id);
    }

    deleteWorkout(id: number): void {
        this.workouts.update(workouts => workouts.filter(w => w.id !== id));
        this.saveWorkouts();
    }

    // Fetch exercise library from API
    getExerciseLibrary() {
        // Mock API - in real app, this would fetch from exercise database
        const mockAPI = 'https://mocki.io/v1/0ccc1a87-f42a-44d3-895e-09feb28c7219';
        return this.http.get<any[]>(mockAPI);
    }
}
