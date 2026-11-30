import {
  IsUUID,
  IsArray,
  IsString,
  IsNumber,
  IsPositive,
  MaxLength,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';

import { Type } from 'class-transformer';

export class CreateBillDetailDto {
  @IsString()
  @MaxLength(150)
  readonly description: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  readonly amount: number;
}

export class CreateBillDto {
  @IsUUID()
  readonly appointmentId: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateBillDetailDto)
  readonly details: CreateBillDetailDto[];
}