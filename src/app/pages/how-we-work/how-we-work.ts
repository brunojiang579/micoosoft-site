import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProcessStepsComponent } from '../../shared/process-steps.component';

@Component({
  selector: 'site-process',
  imports: [RouterLink, ProcessStepsComponent],
  templateUrl: './how-we-work.html',
  styleUrl: './how-we-work.css',
})
export class HowWeWorkPage {}
