import {BaseModel} from './base_model';
import {User} from './usuario';
import {Enterprise} from './enterprise';

export class Employee extends BaseModel{
  user: User;
  enterprise: Enterprise;
}
