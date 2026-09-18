import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  RelationId,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
  Index,
} from 'typeorm';
import { Doctor } from '../doctor/doctor.entity';
import { Clinic } from '../clinic/clinic.entity';

@Entity('doctor_clinics')
@Unique(['doctor', 'clinic'])
export class  DoctorClinic {
  @PrimaryGeneratedColumn('uuid')
  id!: string;


  @Index()
  @ManyToOne(() => Doctor, { nullable: false })  //Many DoctorClinic records can belong to one Doctor 
  @JoinColumn({ name: 'doctor_id' }) // This decorator specifies the foreign key column name in the DoctorClinic table that references the Doctor entity
  doctor!: Doctor; // Gives you a Doctor object when you access the doctor property of a DoctorClinic instance, it gives you access by the id of the doctor, 
                   // and you can also access the full Doctor entity if needed.

                  
  @RelationId((dc: DoctorClinic) => dc.doctor) // This decorator creates a separate property (doctorId) that holds the foreign key value (the id of the related Doctor entity). 
  doctorId!: string;                           // It allows you to access the id of the related Doctor without loading the entire Doctor entity.
                                               //  This is useful for performance optimization, especially when you only need the id and not the full entity.


  @Index()
  @ManyToOne(() => Clinic, { nullable: false }) 
  @JoinColumn({ name: 'clinic_id' })
  clinic!: Clinic;

  @RelationId((dc: DoctorClinic) => dc.clinic)
  clinicId!: string;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  fee!: number;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}