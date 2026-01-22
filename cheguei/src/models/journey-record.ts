import {BaseModel} from './base_model';
import {Journey} from './journey';

export class JourneyRecord extends BaseModel {
  journey: Journey;
  date: Date;
  check_in: string;
  check_out: string;
}
