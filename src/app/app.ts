import { Component, inject } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Meta } from '@angular/platform-browser';
import { filter } from 'rxjs';

@Component({ imports: [RouterLink, RouterLinkActive, RouterOutlet], selector: 'app-root', styleUrl: './app.css', templateUrl: './app.html' })
export class App {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly meta = inject(Meta);
  constructor() {
    this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe(() => {
      let active = this.route;
      while (active.firstChild) active = active.firstChild;
      this.meta.updateTag({ name: 'description', content: active.snapshot.data['description'] ?? '' });
    });
  }
}
