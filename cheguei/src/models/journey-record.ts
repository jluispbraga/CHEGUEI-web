import {BaseModel} from './base_model';
import {Employee} from './employee';

export class JourneyRecord extends BaseModel {
  employee: Employee;
  date: Date;
  check_in: string;
  check_out: string;
}
