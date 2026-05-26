import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { WorkoutService } from '../../services/workout.service';

@Component({
    selector: 'app-workout-list',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './workout-list.component.html',
    styleUrl: './workout-list.component.css'
})
export class WorkoutListComponent implements OnInit {
    workoutService = inject(WorkoutService);
    selectedType: string = 'all';

    ngOnInit() {
        // Workouts already loaded from service
    }

    get filteredWorkouts() {
        if (this.selectedType === 'all') {
            return this.workoutService.workouts();
        }
        return this.workoutService.workouts().filter(w => w.type === this.selectedType);
    }
}
