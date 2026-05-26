import { Routes } from '@angular/router';
import { SignupComponent } from './components/signup/signup.component';
import { SigninComponent } from './components/signin/signin.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { WorkoutListComponent } from './components/workout-list/workout-list.component';
import { WorkoutDetailsComponent } from './components/workout-details/workout-details.component';
import { NewWorkoutComponent } from './components/new-workout/new-workout.component';
import { NutritionComponent } from './components/nutrition/nutrition.component';
import { ProgressComponent } from './components/progress/progress.component';
import { BuddiesComponent } from './components/buddies/buddies.component';
import { ProfileComponent } from './components/profile/profile.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    { path: 'signup', component: SignupComponent },
    { path: 'signin', component: SigninComponent },
    { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
    { path: 'workouts', component: WorkoutListComponent, canActivate: [authGuard] },
    { path: 'workouts/new', component: NewWorkoutComponent, canActivate: [authGuard] },
    { path: 'workouts/:id', component: WorkoutDetailsComponent, canActivate: [authGuard] },
    { path: 'nutrition', component: NutritionComponent, canActivate: [authGuard] },
    { path: 'progress', component: ProgressComponent, canActivate: [authGuard] },
    { path: 'buddies', component: BuddiesComponent, canActivate: [authGuard] },
    { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
    { path: '', redirectTo: 'signin', pathMatch: 'full' }
];
