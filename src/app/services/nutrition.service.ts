import { inject, Injectable, signal, computed } from '@angular/core';
import { Meal, DailyGoals } from '../models/meal.model';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class NutritionService {
    private authService = inject(AuthService);

    meals = signal<Meal[]>([]);
    dailyGoals = signal<DailyGoals>({
        calories: 2000,
        protein: 150,
        carbs: 250,
        fats: 65
    });

    // Computed signals
    todayMeals = computed(() => {
        const today = new Date().toDateString();
        return this.meals().filter(meal =>
            new Date(meal.timestamp).toDateString() === today
        );
    });

    todayCalories = computed(() =>
        this.todayMeals().reduce((sum, meal) => sum + meal.calories, 0)
    );

    todayProtein = computed(() =>
        this.todayMeals().reduce((sum, meal) => sum + meal.protein, 0)
    );

    todayCarbs = computed(() =>
        this.todayMeals().reduce((sum, meal) => sum + meal.carbs, 0)
    );

    todayFats = computed(() =>
        this.todayMeals().reduce((sum, meal) => sum + meal.fats, 0)
    );

    private get mealsKey(): string {
        const user = this.authService.getCurrentUser();
        return `fitflow_meals_${user?.id || 'guest'}`;
    }

    private get goalsKey(): string {
        const user = this.authService.getCurrentUser();
        return `fitflow_goals_${user?.id || 'guest'}`;
    }

    constructor() {
        this.loadMeals();
        this.loadGoals();
    }

    private loadMeals(): void {
        const stored = localStorage.getItem(this.mealsKey);
        if (stored) {
            this.meals.set(JSON.parse(stored));
        }
    }

    private saveMeals(): void {
        localStorage.setItem(this.mealsKey, JSON.stringify(this.meals()));
    }

    private loadGoals(): void {
        const stored = localStorage.getItem(this.goalsKey);
        if (stored) {
            this.dailyGoals.set(JSON.parse(stored));
        }
    }

    private saveGoals(): void {
        localStorage.setItem(this.goalsKey, JSON.stringify(this.dailyGoals()));
    }

    addMeal(meal: Omit<Meal, 'id' | 'userId' | 'timestamp'>): void {
        const user = this.authService.getCurrentUser();
        if (!user) return;

        const newMeal: Meal = {
            ...meal,
            id: Date.now(),
            userId: user.id,
            timestamp: new Date().toISOString()
        };

        this.meals.update(meals => [...meals, newMeal]);
        this.saveMeals();
    }

    updateDailyGoals(goals: DailyGoals): void {
        this.dailyGoals.set(goals);
        this.saveGoals();
    }
}
