import { Injectable, signal } from '@angular/core';
import seedUsers from './mock-users.json';
import { isStrongPassword } from './validators';

export interface Profile {
  id: string;
  fullName: string;
  email: string;
}
interface User extends Profile {
  password: string;
}
const initialUsers: User[] = seedUsers.map((user) => ({ ...user }));

@Injectable({ providedIn: 'root' })
export class MockAuthService {
  private readonly users = signal<User[]>(initialUsers.map((user) => ({ ...user })));
  readonly session = signal<Profile | null>(null);
  latencyMs = 350;

  private delay<T>(value: T): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(value), this.latencyMs));
  }
  async emailAvailable(email: string): Promise<boolean> {
    return this.delay(
      !this.users().some((user) => user.email.toLowerCase() === email.toLowerCase()),
    );
  }
  async register(fullName: string, email: string, password: string): Promise<Profile | null> {
    await this.delay(true);
    if (this.users().some((user) => user.email.toLowerCase() === email.toLowerCase())) return null;
    const user: User = { id: `u${Date.now()}`, fullName, email: email.toLowerCase(), password };
    this.users.update((users) => [...users, user]);
    return this.profile(user);
  }
  async login(email: string, password: string): Promise<Profile | null> {
    const user = this.users().find(
      (item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password,
    );
    const profile = await this.delay(user ? this.profile(user) : null);
    this.session.set(profile);
    return profile;
  }
  async changePassword(currentPassword: string, newPassword: string): Promise<boolean> {
    const session = this.session();
    const user = session && this.users().find((item) => item.id === session.id);
    if (!user || user.password !== currentPassword || !isStrongPassword(newPassword))
      return this.delay(false);
    await this.delay(true);
    this.users.update((users) =>
      users.map((item) => (item.id === user.id ? { ...item, password: newPassword } : item)),
    );
    return true;
  }
  signOut(): void {
    this.session.set(null);
  }
  private profile(user: User): Profile {
    return { id: user.id, fullName: user.fullName, email: user.email };
  }
}
