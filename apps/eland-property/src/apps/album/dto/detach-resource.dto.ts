import { IsNotEmpty, IsString } from 'class-validator';
import { LeaseLabel } from '@eland-property/types/leaseLabel.type';

export class DetachResourceDto {
  @IsString()
  @IsNotEmpty()
  resourceId: string;

  @IsString()
  @IsNotEmpty()
  resourceType: LeaseLabel;
}
