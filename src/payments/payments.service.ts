import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Bill, BillStatus } from '../bills/entities/bill.entity.js';
import {
  Payment,
  PaymentStatus,
} from './entities/payment.entity.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  // Membuat transaksi pembayaran dengan status PENDING
  async create(dto: CreatePaymentDto) {
    return this.dataSource.transaction(async (manager) => {
      const bill = await manager.findOne(Bill, {
        where: { id: dto.billId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!bill) {
        throw new NotFoundException(
          'Tagihan tidak ditemukan',
        );
      }

      if (bill.status === BillStatus.PAID) {
        throw new ConflictException(
          'Tagihan sudah dibayar',
        );
      }

      const amount = Number(dto.amount);
      const totalAmount = Number(bill.totalAmount);

      if (!Number.isFinite(amount) || amount <= 0) {
        throw new BadRequestException(
          'Jumlah pembayaran tidak valid',
        );
      }

      if (amount !== totalAmount) {
        throw new BadRequestException(
          'Jumlah pembayaran harus sesuai dengan total tagihan',
        );
      }

      const payment = manager.create(Payment, {
        paymentNumber: `PAY-${Date.now()}`,
        billId: bill.id,
        paymentMethod: dto.paymentMethod,
        amount: amount.toFixed(2),
        status: PaymentStatus.PENDING,
        paidAt: null,
        receiptNumber: null,
      });

      const savedPayment = await manager.save(payment);

      return {
        message: 'Transaksi pembayaran berhasil dibuat',
        data: savedPayment,
      };
    });
  }

  // Konfirmasi pembayaran
  async confirmPayment(id: string) {
    return this.dataSource.transaction(async (manager) => {
      const payment = await manager.findOne(Payment, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!payment) {
        throw new NotFoundException(
          'Pembayaran tidak ditemukan',
        );
      }

      if (payment.status === PaymentStatus.PAID) {
        throw new ConflictException(
          'Pembayaran sudah dikonfirmasi',
        );
      }

      const bill = await manager.findOne(Bill, {
        where: { id: payment.billId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!bill) {
        throw new NotFoundException(
          'Tagihan tidak ditemukan',
        );
      }

      if (bill.status === BillStatus.PAID) {
        throw new ConflictException(
          'Tagihan sudah dibayar',
        );
      }

      if (
        Number(payment.amount) !== Number(bill.totalAmount)
      ) {
        throw new BadRequestException(
          'Jumlah pembayaran tidak sesuai dengan tagihan',
        );
      }

      // 1. Ubah status pembayaran
      payment.status = PaymentStatus.PAID;
      payment.paidAt = new Date();

      // 2. Buat nomor bukti pembayaran
      payment.receiptNumber = `RCT-${Date.now()}`;

      await manager.save(payment);

      // 3. Ubah status tagihan
      bill.status = BillStatus.PAID;

      await manager.save(bill);

      return {
        message: 'Pembayaran berhasil dikonfirmasi',
        data: {
          payment,
          bill,
        },
      };
    });
  }

  // Menampilkan semua pembayaran
  async findAll() {
    return this.dataSource.getRepository(Payment).find({
      relations: {
        bill: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // Menampilkan satu pembayaran
  async findOne(id: string) {
    const payment = await this.dataSource
      .getRepository(Payment)
      .findOne({
        where: { id },
        relations: {
          bill: {
            details: true,
            appointment: true,
          },
        },
      });

    if (!payment) {
      throw new NotFoundException(
        'Pembayaran tidak ditemukan',
      );
    }

    return payment;
  }

  // Menampilkan bukti pembayaran
  async getReceipt(id: string) {
    const payment = await this.dataSource
      .getRepository(Payment)
      .findOne({
        where: { id },
        relations: {
          bill: {
            details: true,
            appointment: true,
          },
        },
      });

    if (!payment) {
      throw new NotFoundException(
        'Pembayaran tidak ditemukan',
      );
    }

    if (payment.status !== PaymentStatus.PAID) {
      throw new BadRequestException(
        'Bukti pembayaran belum tersedia karena pembayaran belum lunas',
      );
    }

    return {
      receiptNumber: payment.receiptNumber,
      receiptDate: payment.paidAt,
      paymentNumber: payment.paymentNumber,
      paymentMethod: payment.paymentMethod,
      paymentStatus: payment.status,
      bill: {
        billNumber: payment.bill.billNumber,
        totalAmount: payment.bill.totalAmount,
        status: payment.bill.status,
        details: payment.bill.details,
      },
      appointmentId: payment.bill.appointmentId,
      paidAmount: payment.amount,
      paidAt: payment.paidAt,
    };
  }
}