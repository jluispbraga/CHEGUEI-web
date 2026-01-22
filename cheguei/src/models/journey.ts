import {BaseModel} from './base_model';
import {Employee} from './employee';

export const Scale = {
  FIVE_X_TWO: '5x2',
  FIVE_X_ONE: '5x1',
  SIX_X_ONE: '6x1',
  SIX_X_TWO: '6x2',
  TWELVE_X_THIRTY_SIX: '12x36',
  FOUR_X_TWO: '4x2',
  TWO_X_TWO: '2x2',
} as const;

export type Scale = typeof Scale[keyof typeof Scale];

export class Journey extends BaseModel {
  employee: Employee;
  scale: Scale;
  start_time: string;
  end_time: string;
}
