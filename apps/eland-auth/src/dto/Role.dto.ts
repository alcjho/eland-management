import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { RolesEnum } from '../interface/roles.interface';

export class RoleDto {
  @IsString()
  @IsOptional()
  _id: string

  @IsString()
  @IsOptional()
  id: string

  @IsString()
  @IsNotEmpty()
  name: RolesEnum;
}