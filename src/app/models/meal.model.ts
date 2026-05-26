export interface Meal {
    id: number;
    userId: string;
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    timestamp: string;
}

export interface DailyGoals {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
}
