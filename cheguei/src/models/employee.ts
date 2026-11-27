import {BaseModel} from './base_model';
import {User} from './usuario';
import {Enterprise} from './enterprise';

export class Employee extends BaseModel{
  user: User;
  enterprise: Enterprise;
  cpf?: string;
  role?: string;
  base_salary?: number;
  transport_voucher?: boolean;
  transport_voucher_daily_rate?: number;
  transport_voucher_discount_percentage?: number;
}
