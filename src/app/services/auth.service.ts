import { computed, Injectable, signal } from '@angular/core';
import { User } from '../models/user.model';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private storageKey = 'fitflow_users';
    private currentKey = 'fitflow_currentUser';
    private _user = signal<User | null>(this.loadUser());
    isLoggedIn = computed(() => this._user() !== null);

    constructor() { }

    private loadUser(): User | null {
        const currentUser = localStorage.getItem(this.currentKey);
        return currentUser ? JSON.parse(currentUser) : null;
    }

    private getUsers(): User[] {
        return JSON.parse(localStorage.getItem(this.storageKey) || '[]');
    }

    private saveUsers(users: User[]): void {
        localStorage.setItem(this.storageKey, JSON.stringify(users));
    }

    signup(user: User): { success: boolean; message?: string } {
        const users = this.getUsers();

        if (users.some((u: User) => u.email === user.email)) {
            return { success: false, message: 'Email already exists' };
        }

        user.id = Date.now().toString();
        user.joinedDate = new Date().toISOString();

        users.push(user);
        this.saveUsers(users);

        return { success: true };
    }

    signin(email: string, password: string): { success: boolean; message?: string } {
        const users = this.getUsers();

        const found = users.find(
            (u: User) => u.email === email && u.password === password
        );

        if (!found) {
            return { success: false, message: 'Invalid email or password' };
        }

        localStorage.setItem(this.currentKey, JSON.stringify(found));
        this._user.set(found);

        return { success: true };
    }

    getCurrentUser(): User | null {
        return this._user();
    }

    updateProfile(updatedUser: Partial<User>): void {
        const currentUser = this._user();
        if (!currentUser) return;

        const users = this.getUsers();
        const index = users.findIndex(u => u.id === currentUser.id);

        if (index !== -1) {
            const updated = { ...currentUser, ...updatedUser };
            users[index] = updated;
            this.saveUsers(users);
            localStorage.setItem(this.currentKey, JSON.stringify(updated));
            this._user.set(updated);
        }
    }

    signout(): void {
        localStorage.removeItem(this.currentKey);
        this._user.set(null);
    }
}
