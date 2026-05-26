import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NutritionService } from '../../services/nutrition.service';

@Component({
    selector: 'app-nutrition',
    standalone: true,
    imports: [FormsModule, CommonModule],
    templateUrl: './nutrition.component.html',
    styleUrl: './nutrition.component.css'
})
export class NutritionComponent {
    nutritionService = inject(NutritionService);

    addMeal(form: any) {
        if (form.invalid) return;

        this.nutritionService.addMeal({
            name: form.value.name,
            calories: Number(form.value.calories),
            protein: Number(form.value.protein),
            carbs: Number(form.value.carbs),
            fats: Number(form.value.fats)
        });

        form.reset();
    }

    get calorieProgress() {
        const goal = this.nutritionService.dailyGoals().calories;
        const current = this.nutritionService.todayCalories();
        return Math.min((current / goal) * 100, 100);
    }

    get proteinProgress() {
        const goal = this.nutritionService.dailyGoals().protein;
        const current = this.nutritionService.todayProtein();
        return Math.min((current / goal) * 100, 100);
    }
}
