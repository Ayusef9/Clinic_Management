import {
  IsUUID,
  IsEnum,
  IsNumber,
  IsPositive,
} from 'class-validator';

import { PaymentMethod} from '../../payments/entities/payment.entity.js';

import { Type } from 'class-transformer';

export class CreatePaymentDto {
  @IsUUID()
  readonly billId: string;

  @IsEnum(PaymentMethod)
  readonly paymentMethod: PaymentMethod;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  readonly amount: number;
}