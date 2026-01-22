import {Routes} from '@angular/router';
import {EmployeeBeat} from './employee-beat/employee-beat';
import {Absences} from './absences/absences';

export const ROUTES: Routes = [
  {path: "employee-beat", component: EmployeeBeat},
  {path: "absences", component: Absences},
]
