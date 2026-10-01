import { RefundStatus } from "@common/enums";
import { Appointment } from "@modules/appointments/appointment.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn, RelationId, UpdateDateColumn } from "typeorm";

@Entity('refunds')
export class Refund {

  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @OneToOne(() => Appointment, { nullable: false })
  @JoinColumn({ name: 'appointment_id' })
  appointment!: Appointment;

  @RelationId((refund: Refund) => refund.appointment)
  appointmentId!: string;

  @Column( {type: 'numeric', precision: 10, scale: 2 })
  amount!: string;


  @Column( {type: 'enum', enum: RefundStatus, default: RefundStatus.PENDING })
  status!: RefundStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  providerRefundId!: string | null;


 // How many times we tried to send it to the provider, and why the last try failed.
  @Column({ type: 'integer', default: 0 })
  attempts!: number;

  
  @Column({ type: 'text', nullable: true })
  failureReason!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  settledAt!: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date; // = when the refund was issued

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
