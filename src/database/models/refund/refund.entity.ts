import { RefundStatus } from "@common/enums";
import { Appointment } from "@modules/appointments/appointment.entity";
import { Column, CreateDateColumn, JoinColumn, OneToOne, PrimaryGeneratedColumn, RelationId, UpdateDateColumn } from "typeorm";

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

  // true = the outcome came from the 2-minute grace quote, not from the live 24h check
  @Column({ type: 'boolean', default: false })

  cancellationQuoteHonoured!: boolean;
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
