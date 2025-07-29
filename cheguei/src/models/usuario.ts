import {BaseModel} from './base_model';

export class User extends BaseModel{
  username: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  name: string;
  is_staff: boolean;
  is_active: boolean;
  is_superuser: boolean;
}
