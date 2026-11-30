import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Bill, BillStatus } from './entities/bill.entity.js';
import { BillDetail } from './entities/bill-detail.entity.js';
import { Appointment } from '../appointments/entities/appointment-entity.js';
import { CreateBillDto } from './dto/create-bill.dto.js';

@Injectable()
export class BillsService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateBillDto) {
    return this.dataSource.transaction(async (manager) => {
      const appointment = await manager.findOne(Appointment, {
        where: { id: dto.appointmentId },
      });

      if (!appointment) {
        throw new NotFoundException(
          'Appointment tidak ditemukan',
        );
      }

      const existingBill = await manager.findOne(Bill, {
        where: { appointmentId: dto.appointmentId },
      });

      if (existingBill) {
        throw new ConflictException(
          'Tagihan untuk appointment ini sudah dibuat',
        );
      }

      let total = 0;

      const bill = manager.create(Bill, {
        billNumber: `BILL-${Date.now()}`,
        appointmentId: dto.appointmentId,
        totalAmount: '0.00',
        status: BillStatus.PENDING,
      });

      const savedBill = await manager.save(bill);

      for (const item of dto.details) {
        const amount = Number(item.amount);

        if (!Number.isFinite(amount) || amount <= 0) {
          throw new BadRequestException(
            'Jumlah biaya harus lebih dari 0',
          );
        }

        total += amount;

        const detail = manager.create(BillDetail, {
          billId: savedBill.id,
          description: item.description,
          amount: amount.toFixed(2),
        });

        await manager.save(detail);
      }

      savedBill.totalAmount = total.toFixed(2);

      await manager.save(savedBill);

      return {
        message: 'Tagihan berhasil dibuat',
        data: await manager.findOne(Bill, {
          where: { id: savedBill.id },
          relations: {
            appointment: true,
            details: true,
          },
        }),
      };
    });
  }

  async findAll() {
    return this.dataSource.getRepository(Bill).find({
      relations: {
        appointment: true,
        details: true,
        payments: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const bill = await this.dataSource
      .getRepository(Bill)
      .findOne({
        where: { id },
        relations: {
          appointment: true,
          details: true,
          payments: true,
        },
      });

    if (!bill) {
      throw new NotFoundException(
        'Tagihan tidak ditemukan',
      );
    }

    return bill;
  }
}