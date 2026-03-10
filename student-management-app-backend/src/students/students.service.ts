import { 
  Injectable, 
  NotFoundException, 
  ConflictException,
  BadRequestException 
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between, In } from 'typeorm';
import { Student } from './entities/student.entity';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
  ) {}

  async create(createStudentDto: CreateStudentDto): Promise<Student> {
    // Check if email already exists
    const existingStudent = await this.studentRepository.findOne({
      where: { email: createStudentDto.email },
    });

    if (existingStudent) {
      throw new ConflictException('Student with this email already exists');
    }

    const student = this.studentRepository.create({
      ...createStudentDto,
      enrollmentDate: createStudentDto.enrollmentDate || new Date(),
    });

    return this.studentRepository.save(student);
  }

  async findAll(params: {
    page: number;
    limit: number;
    search?: string;
    status?: string;
    course?: string;
    sortBy: string;
    sortOrder: 'ASC' | 'DESC';
  }) {
    const { page, limit, search, status, course, sortBy, sortOrder } = params;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (course) {
      where.course = course;
    }

    if (search) {
      where.name = Like(`%${search}%`);
    }

    // Get total count
    const total = await this.studentRepository.count({ where });

    // Get paginated results
    const students = await this.studentRepository.find({
      where,
      order: { [sortBy]: sortOrder },
      skip,
      take: limit,
    });

    return {
      data: students,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrevious: page > 1,
      },
    };
  }

  async findOne(id: string): Promise<Student> {
    const student = await this.studentRepository.findOne({ where: { id } });

    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    return student;
  }

  async update(id: string, updateStudentDto: UpdateStudentDto): Promise<Student> {
    const student = await this.findOne(id);

    // Check email uniqueness if being updated
    if (updateStudentDto.email && updateStudentDto.email !== student.email) {
      const existingStudent = await this.studentRepository.findOne({
        where: { email: updateStudentDto.email },
      });

      if (existingStudent) {
        throw new ConflictException('Student with this email already exists');
      }
    }

    Object.assign(student, updateStudentDto);
    return this.studentRepository.save(student);
  }

  async remove(id: string): Promise<void> {
    const student = await this.findOne(id);
    await this.studentRepository.remove(student);
  }

  async getStatistics() {
    const total = await this.studentRepository.count();
    
    const activeStudents = await this.studentRepository.count({
      where: { status: 'active' },
    });

    const graduatedStudents = await this.studentRepository.count({
      where: { status: 'graduated' },
    });

    // Average age
    const ageResult = await this.studentRepository
      .createQueryBuilder('student')
      .select('AVG(student.age)', 'average')
      .getRawOne();

    // Course distribution
    const courseDistribution = await this.studentRepository
      .createQueryBuilder('student')
      .select('student.course', 'course')
      .addSelect('COUNT(*)', 'count')
      .groupBy('student.course')
      .getRawMany();

    // Grade distribution
    const gradeDistribution = await this.studentRepository
      .createQueryBuilder('student')
      .select('student.grade', 'grade')
      .addSelect('COUNT(*)', 'count')
      .groupBy('student.grade')
      .getRawMany();

    // Recent enrollments (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentEnrollments = await this.studentRepository.count({
      where: {
        enrollmentDate: Between(thirtyDaysAgo, new Date()),
      },
    });

    return {
      total,
      activeStudents,
      graduatedStudents,
      averageAge: Math.round(ageResult?.average || 0),
      courseDistribution,
      gradeDistribution,
      recentEnrollments,
      completionRate: total ? Math.round((graduatedStudents / total) * 100) : 0,
    };
  }

  async archive(id: string): Promise<Student> {
    const student = await this.findOne(id);
    student.status = 'inactive';
    return this.studentRepository.save(student);
  }

  async bulkCreate(createStudentDtos: CreateStudentDto[]): Promise<Student[]> {
    const students = this.studentRepository.create(createStudentDtos);
    return this.studentRepository.save(students);
  }

  async bulkDelete(ids: string[]): Promise<void> {
    await this.studentRepository.delete({ id: In(ids) });
  }
}