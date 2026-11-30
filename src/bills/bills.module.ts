import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BillsController } from './bills.controller.js';
import { BillsService } from './bills.service.js';
import { Bill } from './entities/bill.entity.js';
import { BillDetail } from './entities/bill-detail.entity.js';
import { Appointment } from '../appointments/entities/appointment-entity.js';
import { Payment } from '../payments/entities/payment.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Bill,
      BillDetail,
      Appointment,
      Payment,
    ]),
  ],
  controllers: [BillsController],
  providers: [BillsService],
  exports: [BillsService],
})
export class BillsModule {}