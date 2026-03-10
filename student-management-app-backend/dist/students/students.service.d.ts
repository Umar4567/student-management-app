import { Repository } from 'typeorm';
import { Student } from './entities/student.entity';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
export declare class StudentsService {
    private studentRepository;
    constructor(studentRepository: Repository<Student>);
    create(createStudentDto: CreateStudentDto): Promise<Student>;
    findAll(params: {
        page: number;
        limit: number;
        search?: string;
        status?: string;
        course?: string;
        sortBy: string;
        sortOrder: 'ASC' | 'DESC';
    }): Promise<{
        data: Student[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
            hasNext: boolean;
            hasPrevious: boolean;
        };
    }>;
    findOne(id: string): Promise<Student>;
    update(id: string, updateStudentDto: UpdateStudentDto): Promise<Student>;
    remove(id: string): Promise<void>;
    getStatistics(): Promise<{
        total: number;
        activeStudents: number;
        graduatedStudents: number;
        averageAge: number;
        courseDistribution: any[];
        gradeDistribution: any[];
        recentEnrollments: number;
        completionRate: number;
    }>;
    archive(id: string): Promise<Student>;
    bulkCreate(createStudentDtos: CreateStudentDto[]): Promise<Student[]>;
    bulkDelete(ids: string[]): Promise<void>;
}
