import {Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn} from 'typeorm';
import type { Bill } from './bill.entity.js';

@Entity('bill_details')
export class BillDetail {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Foreign key column -> bills.id
  @Column({ name: 'bill_id', type: 'uuid' })
  billId: string;

  @ManyToOne('Bill', 'details', {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'bill_id' })
  bill: Bill;

  @Column({ type: 'varchar', length: 255 })
  description: string;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
  })
  amount: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}