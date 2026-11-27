import {Routes} from '@angular/router';
import {EmployeeBeat} from './employee-beat/employee-beat';
import {Absences} from './absences/absences';
import {HolidayCalendar} from './holiday-calendar/holiday-calendar';

export const ROUTES: Routes = [
  {path: "employee-beat", component: EmployeeBeat},
  {path: "absences", component: Absences},
  {path: "calendar", component: HolidayCalendar},
]
