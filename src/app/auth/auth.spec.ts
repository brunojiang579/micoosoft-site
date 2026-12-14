import { describe, expect, it, vi } from 'vitest';
import { hasEdgeWhitespace, isStrongPassword, isValidEmail, whitespaceError } from './validators';
import { MockAuthService } from './mock-auth.service';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from '../app';
import { routes } from '../app.routes';
import { signedInGuard } from './signed-in.guard';
import { runInInjectionContext, EnvironmentInjector } from '@angular/core';
import { AccountPage } from './account';

describe('auth validation helpers', () => {
  it('rejects edge whitespace and accepts internal whitespace', () => {
    expect(hasEdgeWhitespace(' x')).toBe(true);
    expect(hasEdgeWhitespace('x ')).toBe(true);
    expect(hasEdgeWhitespace('a b')).toBe(false);
  });
  it('treats whitespace-only values as required', () => {
    expect(whitespaceError('   ', 'Email')?.kind).toBe('required');
    expect(whitespaceError(' x ', 'Email')?.kind).toBe('whitespace');
  });
  it('checks email shape and password complexity', () => {
    expect(isValidEmail('person@example.com')).toBe(true);
    expect(isValidEmail('broken@')).toBe(false);
    expect(isStrongPassword('123456!')).toBe(false);
    expect(isStrongPassword('abc1234!')).toBe(true);
    expect(isStrongPassword('abcd 123!')).toBe(true);
  });
});

describe('authentication UI and navigation', () => {
  it('shows Sign Up while signed out and a greeting link when signed in', () => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] });
    const fixture = TestBed.createComponent(App);
    const auth = TestBed.inject(MockAuthService);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Sign Up');
    expect(fixture.nativeElement.textContent).not.toContain('Hello,');
    auth.session.set({ id: 'u1', fullName: 'Alex Morgan', email: 'alex@example.com' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Hello, Alex Morgan');
    expect(fixture.nativeElement.querySelector('a[routerLink="/sign-up"]')).toBeNull();
    TestBed.resetTestingModule();
  });
  it('redirects a signed-out visitor and allows an active session through the account guard', () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const injector = TestBed.inject(EnvironmentInjector);
    const auth = TestBed.inject(MockAuthService);
    const guard = () =>
      runInInjectionContext(injector, () => signedInGuard({} as never, {} as never));
    expect(guard()).toEqual(TestBed.inject(Router).parseUrl('/sign-in'));
    auth.session.set({ id: 'u2', fullName: 'Taylor Chen', email: 'taylor@example.com' });
    expect(guard()).toBe(true);
    TestBed.resetTestingModule();
  });
  it('renders profile, change password, and sign out controls without exposing credentials', () => {
    TestBed.configureTestingModule({ imports: [AccountPage] });
    const auth = TestBed.inject(MockAuthService);
    auth.session.set({ id: 'u1', fullName: 'Alex Morgan', email: 'alex@example.com' });
    const fixture = TestBed.createComponent(AccountPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Alex Morgan');
    expect(fixture.nativeElement.textContent).toContain('Change Password');
    expect(fixture.nativeElement.textContent).toContain('Sign Out');
    expect(fixture.nativeElement.textContent).not.toContain('AlexDemo!1');
    TestBed.resetTestingModule();
  });
});

describe('MockAuthService', () => {
  it('checks duplicate email case-insensitively and returns profile-only sessions', async () => {
    const auth = new MockAuthService();
    auth.latencyMs = 0;
    await expect(auth.emailAvailable('ALEX@EXAMPLE.COM')).resolves.toBe(false);
    const profile = await auth.login('ALEX@EXAMPLE.COM', 'AlexDemo!1');
    expect(profile).toEqual({ id: 'u1', fullName: 'Alex Morgan', email: 'alex@example.com' });
    expect(profile).not.toHaveProperty('password');
    expect(auth.session()).toEqual(profile);
  });
  it('registers in memory, changes password, and signs out locally', async () => {
    const auth = new MockAuthService();
    auth.latencyMs = 0;
    const created = await auth.register('New User', 'new@example.com', 'Strong!123');
    expect(created).not.toHaveProperty('password');
    expect(await auth.emailAvailable('NEW@example.com')).toBe(false);
    await auth.login('new@example.com', 'Strong!123');
    expect(await auth.changePassword('Strong!123', 'Other!1234')).toBe(true);
    expect(await auth.login('NEW@example.com', 'Strong!123')).toBeNull();
    expect(await auth.login('new@example.com', 'Other!1234')).not.toBeNull();
    auth.signOut();
    expect(auth.session()).toBeNull();
  });
  it('simulates operation latency', async () => {
    vi.useFakeTimers();
    const auth = new MockAuthService();
    auth.latencyMs = 200;
    const pending = auth.emailAvailable('alex@example.com');
    await vi.advanceTimersByTimeAsync(199);
    let settled = false;
    void pending.then(() => (settled = true));
    await Promise.resolve();
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await expect(pending).resolves.toBe(false);
    vi.useRealTimers();
  });
});
