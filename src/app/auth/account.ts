import { Component, inject, signal } from '@angular/core';
import { FormField, form, required, validate } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { MockAuthService } from './mock-auth.service';
import { isStrongPassword, whitespaceError } from './validators';

@Component({
  selector: 'auth-account',
  imports: [FormField],
  templateUrl: './account.html',
  styleUrl: './auth.css',
})
export class AccountPage {
  protected auth = inject(MockAuthService);
  private router = inject(Router);
  private model = signal({ currentPassword: '', newPassword: '', confirmPassword: '' });
  protected status = signal('');
  protected busy = signal(false);
  protected form = form(this.model, (p) => {
    required(p.currentPassword, { message: 'Current password is required.' });
    validate(p.currentPassword, ({ value }) => whitespaceError(value(), 'Password'));
    required(p.newPassword, { message: 'New password is required.' });
    validate(
      p.newPassword,
      ({ value }) =>
        whitespaceError(value(), 'Password') ??
        (!isStrongPassword(value())
          ? { kind: 'strength', message: 'Use at least 8 characters and one special character.' }
          : null),
    );
    required(p.confirmPassword, { message: 'Please confirm your new password.' });
    validate(
      p.confirmPassword,
      ({ value, valueOf }) =>
        whitespaceError(value(), 'Confirmation') ??
        (value() !== valueOf(p.newPassword)
          ? { kind: 'match', message: 'Passwords must match.' }
          : null),
    );
  });
  protected async submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    this.form().markAsTouched();
    if (!this.form().valid()) return;
    this.busy.set(true);
    const m = this.model();
    const ok = await this.auth.changePassword(m.currentPassword, m.newPassword);
    this.busy.set(false);
    this.status.set(ok ? 'Password updated.' : 'Current password is incorrect.');
    if (ok) this.model.set({ currentPassword: '', newPassword: '', confirmPassword: '' });
  }
  protected signOut(): void {
    this.auth.signOut();
    this.router.navigateByUrl('/');
  }
  protected modelReset(): void {
    this.model.set({ currentPassword: '', newPassword: '', confirmPassword: '' });
    this.status.set('');
  }
}
