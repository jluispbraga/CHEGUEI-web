import {BaseModel} from './base_model';

export class Enterprise extends BaseModel {
    name: string;
    legal_name?: string;
    cnpj?: string;
}
