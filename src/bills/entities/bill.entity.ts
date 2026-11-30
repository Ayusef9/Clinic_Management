import {Column, CreateDateColumn, Entity, JoinColumn, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn} from 'typeorm';
import type { Appointment } from '../../appointments/entities/appointment-entity.js';
import type { BillDetail } from './bill-detail.entity.js';
import type { Payment } from '../../payments/entities/payment.entity.js';

export enum BillStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
}

@Entity('bills')
export class Bill {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'bill_number', type: 'varchar', length: 50, unique: true })
  billNumber: string;

  // Foreign key column -> appointments.id
  @Column({ name: 'appointment_id', type: 'uuid', unique: true })
  appointmentId: string;

  @OneToOne('Appointment', {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'appointment_id' })
  appointment: Appointment;

  @OneToMany('BillDetail', 'bill')
  details: BillDetail[];

  @OneToMany('Payment', 'bill')
  payments: Payment[];

  @Column({
    name: 'total_amount',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
  })
  totalAmount: string;

  @Column({
    type: 'enum',
    enum: BillStatus,
    default: BillStatus.PENDING,
  })
  status: BillStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}