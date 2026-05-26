import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { WorkoutService } from '../../services/workout.service';
import { NutritionService } from '../../services/nutrition.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
    authService = inject(AuthService);
    workoutService = inject(WorkoutService);
    nutritionService = inject(NutritionService);
    private router = inject(Router);

    ngOnInit() {
        // Data is already loaded via services
    }

    signout() {
        this.authService.signout();
        this.router.navigate(['/signin']);
    }
}
