import {BaseModel} from './base_model';
import {Employee} from './employee';

export class JourneyRecord extends BaseModel {
  employee: Employee;
  date: Date;
  check_in: string;
  lunch_start?: string;
  lunch_end?: string;
  check_out: string;
  lunch_break_minutes?: number;
  worked_minutes?: number;
}
