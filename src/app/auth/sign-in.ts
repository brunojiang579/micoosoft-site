import { Component, inject, signal } from '@angular/core';
import { FormField, email, form, required, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { MockAuthService } from './mock-auth.service';
import { whitespaceError } from './validators';

@Component({
  selector: 'auth-sign-in',
  imports: [FormField, RouterLink],
  templateUrl: './sign-in.html',
  styleUrl: './auth.css',
})
export class SignInPage {
  private model = signal({ email: '', password: '' });
  private auth = inject(MockAuthService);
  private router = inject(Router);
  protected status = signal('');
  protected busy = signal(false);
  protected form = form(this.model, (p) => {
    required(p.email, { message: 'Email is required.' });
    email(p.email, { message: 'Enter a valid email address.' });
    validate(p.email, ({ value }) => whitespaceError(value(), 'Email'));
    required(p.password, { message: 'Password is required.' });
    validate(p.password, ({ value }) => whitespaceError(value(), 'Password'));
  });
  protected async submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    this.form().markAsTouched();
    if (!this.form().valid()) return;
    this.busy.set(true);
    const m = this.model();
    const user = await this.auth.login(m.email.toLowerCase(), m.password);
    this.busy.set(false);
    if (!user) {
      this.status.set("Username and Password don't match");
      return;
    }
    this.router.navigateByUrl('/');
  }
}
