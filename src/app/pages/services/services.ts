import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { offers } from '../../shared/offers';

@Component({
  selector: 'site-services',
  imports: [RouterLink],
  templateUrl: './services.html',
  styleUrl: './services.css',
})
export class ServicesPage {
  protected readonly offers = offers;
}
