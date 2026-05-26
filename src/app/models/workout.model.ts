export interface Exercise {
    name: string;
    sets: Set[];
    muscleGroup: string;
}

export interface Set {
    reps: number;
    weight: number;
}

export interface Workout {
    id: number;
    userId: string;
    date: string;
    type: 'strength' | 'cardio' | 'flexibility';
    exercises: Exercise[];
    duration: number;
    notes: string;
    createdAt: string;
}
