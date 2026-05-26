import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-signin',
    standalone: true,
    imports: [FormsModule, RouterLink],
    templateUrl: './signin.component.html',
    styleUrl: './signin.component.css'
})
export class SigninComponent {
    private authService = inject(AuthService);
    private router = inject(Router);

    submit(form: any) {
        if (form.invalid) return;

        const result = this.authService.signin(form.value.email, form.value.password);

        if (result.success) {
            this.router.navigate(['/dashboard']);
        } else {
            alert(result.message);
        }
    }
}
