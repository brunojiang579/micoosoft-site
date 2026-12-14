import { Component, signal } from '@angular/core';
import { FormField, email, form, required } from '@angular/forms/signals';

interface ContactDetails {
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
}

@Component({
  selector: 'site-contact',
  imports: [FormField],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class ContactPage {
  private readonly model = signal<ContactDetails>({
    name: '',
    email: '',
    company: '',
    service: '',
    message: '',
  });
  protected readonly contactForm = form(this.model, (path) => {
    required(path.name);
    required(path.email);
    email(path.email);
    required(path.message);
  });
  protected readonly status = signal('');
  protected readonly attempted = signal(false);

  protected onSubmit(event: SubmitEvent): void {
    event.preventDefault();
    this.attempted.set(true);
    if (!this.contactForm().valid()) {
      this.status.set('Please correct the highlighted fields.');
      return;
    }
    this.status.set(
      'This prototype does not send or store messages. Please check back when a public contact channel is confirmed.',
    );
  }
}
