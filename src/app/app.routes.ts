import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'map', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./auth/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'map',
    loadComponent: () =>
      import('./map/map.component').then(m => m.MapComponent),
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: 'map' },
];
