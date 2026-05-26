import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';

@Component({
    selector: 'app-signup',
    standalone: true,
    imports: [FormsModule, RouterLink],
    templateUrl: './signup.component.html',
    styleUrl: './signup.component.css'
})
export class SignupComponent {
    private authService = inject(AuthService);
    private router = inject(Router);

    submit(form: any) {
        if (form.invalid) return;

        const user: Partial<User> = {
            name: form.value.name,
            email: form.value.email,
            password: form.value.password,
            fitnessGoal: form.value.fitnessGoal,
            currentWeight: Number(form.value.currentWeight),
            height: Number(form.value.height)
        };

        const result = this.authService.signup(user as User);

        if (result.success) {
            this.router.navigate(['/signin']);
        } else {
            alert(result.message);
        }
    }
}
