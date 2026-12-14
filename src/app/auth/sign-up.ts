import { Component, signal, inject } from '@angular/core';
import { FormField, email, form, required, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { MockAuthService } from './mock-auth.service';
import { hasEdgeWhitespace, isStrongPassword, whitespaceError } from './validators';

@Component({
  selector: 'auth-sign-up',
  imports: [FormField, RouterLink],
  templateUrl: './sign-up.html',
  styleUrl: './auth.css',
})
export class SignUpPage {
  private model = signal({ fullName: '', email: '', password: '', confirmPassword: '' });
  private auth = inject(MockAuthService);
  private router = inject(Router);
  protected form = form(this.model, (p) => {
    required(p.fullName, { message: 'Full name is required.' });
    validate(p.fullName, ({ value }) => whitespaceError(value(), 'Full name'));
    required(p.email, { message: 'Email is required.' });
    email(p.email, { message: 'Enter a valid email address.' });
    validate(p.email, ({ value }) => whitespaceError(value(), 'Email'));
    required(p.password, { message: 'Password is required.' });
    validate(
      p.password,
      ({ value }) =>
        whitespaceError(value(), 'Password') ??
        (!isStrongPassword(value())
          ? { kind: 'strength', message: 'Use at least 8 characters and one special character.' }
          : null),
    );
    required(p.confirmPassword, { message: 'Please confirm your password.' });
    validate(
      p.confirmPassword,
      ({ value, valueOf }) =>
        whitespaceError(value(), 'Confirmation') ??
        (value() !== valueOf(p.password)
          ? { kind: 'match', message: 'Passwords must match.' }
          : null),
    );
  });
  protected status = signal('');
  protected checking = signal(false);
  protected available = signal<boolean | null>(null);
  private timer?: ReturnType<typeof setTimeout>;
  protected checkEmail(): void {
    clearTimeout(this.timer);
    const value = this.model().email;
    this.available.set(null);
    if (!value || hasEdgeWhitespace(value) || !/^\S+@\S+\.\S+$/.test(value)) return;
    this.timer = setTimeout(async () => {
      this.checking.set(true);
      this.status.set('Checking email address…');
      const result = await this.auth.emailAvailable(value.toLowerCase());
      this.checking.set(false);
      this.available.set(result);
      this.status.set(
        result ? 'Email address is available.' : 'This email address is already registered.',
      );
    }, 300);
  }
  protected async submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    this.form().markAsTouched();
    if (!this.form().valid()) {
      this.status.set('Please correct the highlighted fields.');
      return;
    }
    if (this.checking()) return;
    if (this.available() === null) {
      this.checking.set(true);
      const a = await this.auth.emailAvailable(this.model().email.toLowerCase());
      this.available.set(a);
      this.checking.set(false);
    }
    if (!this.available()) {
      this.status.set('This email address is already registered.');
      return;
    }
    const m = this.model();
    const profile = await this.auth.register(m.fullName, m.email, m.password);
    if (!profile) {
      this.available.set(false);
      this.status.set('This email address is already registered.');
      return;
    }
    this.status.set('Account created. You can now sign in.');
    this.router.navigateByUrl('/sign-in');
  }
}
