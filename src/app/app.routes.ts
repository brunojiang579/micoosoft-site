import { Routes } from '@angular/router';
import { AboutPage } from './pages/about/about';
import { ContactPage } from './pages/contact/contact';
import { HomePage } from './pages/home/home';
import { HowWeWorkPage } from './pages/how-we-work/how-we-work';
import { PrivacyPage } from './pages/privacy/privacy';
import { ServicesPage } from './pages/services/services';
import { TermsPage } from './pages/terms/terms';

export const routes: Routes = [
  { path: '', component: HomePage, title: 'Micoosoft ? Software, made deliberate', data: { description: 'Micoosoft builds software and helps teams decide what to build, with proposed delivery and consulting services.' } },
  { path: 'services', component: ServicesPage, title: 'Services ? Micoosoft', data: { description: 'Explore Micoosoft?s proposed custom software, technical consulting, and dedicated team services.' } },
  { path: 'how-we-work', component: HowWeWorkPage, title: 'How we work ? Micoosoft', data: { description: 'Learn how Micoosoft discovers, shapes, builds, and hands over software with visible progress and shared ownership.' } },
  { path: 'about', component: AboutPage, title: 'About ? Micoosoft', data: { description: 'Learn about Micoosoft. Company details and operating location are in draft pending owner confirmation.' } },
  { path: 'contact', component: ContactPage, title: 'Contact ? Micoosoft', data: { description: 'Contact Micoosoft to discuss a software project or technical consulting. The current form is a non-sending prototype.' } },
  { path: 'privacy', component: PrivacyPage, title: 'Privacy ? Micoosoft', data: { description: 'Draft privacy information for the Micoosoft website, pending owner and legal review.' } },
  { path: 'terms', component: TermsPage, title: 'Terms ? Micoosoft', data: { description: 'Draft terms of use for the Micoosoft website, pending owner and legal review.' } },
  { path: '**', redirectTo: '' },
];
