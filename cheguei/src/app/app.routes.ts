import { Routes } from '@angular/router';
import {Login} from './login/login';
import {Base} from './base/base';
import {Home} from './home/home';
import {FirstAccess} from './first-access/first-access';
import {authGuard} from '../services/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: Login
  },
  {
    path: 'first-access',
    component: FirstAccess
  },
  {
    path: '',
    component: Base,
    canActivate: [authGuard],
    children: [
      {
        path: "",
        redirectTo: "home",
        pathMatch: "full"
      },
      {
        path: "home",
        component: Home,
      },
      {
        path: "module/:module",
        loadComponent: () => import("./module-home/module-home").then(m => m.ModuleHome),
      },
      {
        path: "access_control",
        loadChildren: () => import("./access_control/access_control.route").then(m => m.ROUTES),
      },
      {
        path: "beat",
        loadChildren: () => import("./beat/beat.route").then(m => m.ROUTES),
      },
      {
        path: "registration",
        loadChildren: () => import("./registration/registration.route").then(m => m.ROUTES),
      },
      {
        path: "reports",
        loadChildren: () => import("./reports/reports.route").then(m => m.ROUTES),
      },
    ]
  },
  {
    path: '**',
    redirectTo: 'home',
  },
];


