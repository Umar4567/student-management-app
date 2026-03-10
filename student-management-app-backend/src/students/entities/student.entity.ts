import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn, 
  UpdateDateColumn,
  Index 
} from 'typeorm';

@Entity('students')
export class Student {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  @Index()
  name: string;

  @Column({ unique: true })
  @Index()
  email: string;

  @Column({ type: 'int' })
  age: number;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ length: 50 })
  course: string;

  @Column({ length: 5 })
  grade: string;

  @Column({ 
    type: 'enum', 
    enum: ['active', 'inactive', 'graduated', 'suspended'],
    default: 'active'
  })
  status: string;

  @Column({ type: 'date', nullable: true })
  enrollmentDate: Date;

  @Column({ type: 'date', nullable: true })
  graduationDate: Date;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}