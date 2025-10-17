import {Routes} from '@angular/router';
import {Enterprises} from './enterprises/enterprises';
import {Employees} from './employees/employees';
import {Beat} from './beat/beat';
import {EmployeesItem} from './employees/employees-item/employees-item';
import {EnterprisesItem} from './enterprises/enterprises-item/enterprises-item';

export const ROUTES: Routes = [
  {path: "enterprises", component: Enterprises},
  {path: "enterprises/:action", component: EnterprisesItem},
  {path: "employees", component: Employees},
  {path: "employees/:action", component: EmployeesItem},
  {path: "beat", component: Beat},
];
