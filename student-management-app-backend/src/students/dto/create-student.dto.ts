import { 
  IsString, 
  IsEmail, 
  IsNumber, 
  IsOptional, 
  IsEnum, 
  Min, 
  Max, 
  Length,
  Matches,
  IsDateString
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateStudentDto {
  @ApiProperty({ example: 'Emma Watson' })
  @IsString()
  @Length(3, 100)
  @Matches(/^[a-zA-Z\s]+$/, { message: 'Name can only contain letters and spaces' })
  name: string;

  @ApiProperty({ example: 'emma.watson@university.edu' })
  @IsEmail()
  @Length(5, 255)
  email: string;

  @ApiProperty({ example: 22 })
  @IsNumber()
  @Min(16)
  @Max(100)
  age: number;

  @ApiProperty({ example: '+1 234-567-8901', required: false })
  @IsOptional()
  @IsString()
  @Matches(/^[\d\s\-+()]{10,}$/, { message: 'Invalid phone number format' })
  phone?: string;

  @ApiProperty({ example: '123 College Ave, Boston, MA', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ example: 'Computer Science' })
  @IsString()
  @Length(2, 50)
  course: string;

  @ApiProperty({ example: 'A+' })
  @IsString()
  @Matches(/^[A-F][+-]?$/, { message: 'Invalid grade format' })
  grade: string;

  @ApiProperty({ enum: ['active', 'inactive', 'graduated', 'suspended'], default: 'active' })
  @IsOptional()
  @IsEnum(['active', 'inactive', 'graduated', 'suspended'])
  status?: string;

  @ApiProperty({ example: '2023-09-01', required: false })
  @IsOptional()
  @IsDateString()
  enrollmentDate?: Date;

  @ApiProperty({ example: '2027-05-15', required: false })
  @IsOptional()
  @IsDateString()
  graduationDate?: Date;
}