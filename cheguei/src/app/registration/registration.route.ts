import {Routes} from '@angular/router';
import {Enterprise} from './enterprise/enterprise';
import {Employee} from './employee/employee';
import {Beat} from './beat/beat';

export const ROUTES: Routes = [
  {path: "enterprise", component: Enterprise},
  {path: "employee", component: Employee},
  {path: "beat", component: Beat},
];
