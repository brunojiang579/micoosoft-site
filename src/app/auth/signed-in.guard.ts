import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MockAuthService } from './mock-auth.service';

export const signedInGuard: CanActivateFn = () =>
  inject(MockAuthService).session() ? true : inject(Router).parseUrl('/sign-in');
