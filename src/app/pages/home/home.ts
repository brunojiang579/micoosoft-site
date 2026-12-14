import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { offers } from '../../shared/offers';
import { ProcessStepsComponent } from '../../shared/process-steps.component';
import { DevelopmentSlider } from './development-slider';

@Component({
  selector: 'site-home',
  imports: [RouterLink, ProcessStepsComponent, DevelopmentSlider],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomePage {
  protected readonly offers = offers;
}
