import {BaseModel} from './base_model';

export class Group extends BaseModel{
  name: string;
  permissions: number[];
}
