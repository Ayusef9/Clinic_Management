import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';
import { Payment } from './entities/payment.entity.js';
import { Bill } from '../bills/entities/bill.entity.js';
import { BillDetail } from '../bills/entities/bill-detail.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Payment,
      Bill,
      BillDetail,
    ]),
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}