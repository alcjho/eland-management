export interface RolesInterface {
    id?: string;
    _id?: string;
    name: RolesEnum;
}

export enum RolesEnum {
    Admin,
    Owner,
    Manager,
    Tenant
}