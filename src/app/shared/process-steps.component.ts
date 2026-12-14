import { Component, input } from '@angular/core';
import { processSteps } from './process-steps';
@Component({
  selector: 'site-process-steps',
  templateUrl: './process-steps.component.html',
  styleUrl: './process-steps.component.css',
})
export class ProcessStepsComponent {
  readonly large = input(false);
  protected readonly steps = processSteps;
}
