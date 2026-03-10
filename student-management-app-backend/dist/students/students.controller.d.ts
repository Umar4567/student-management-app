import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { StudentResponseDto } from './dto/student-response.dto';
export declare class StudentsController {
    private readonly studentsService;
    constructor(studentsService: StudentsService);
    create(createStudentDto: CreateStudentDto): Promise<StudentResponseDto>;
    findAll(page?: number, limit?: number, search?: string, status?: string, course?: string, sortBy?: string, sortOrder?: 'ASC' | 'DESC'): Promise<{
        data: import("./entities/student.entity").Student[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
            hasNext: boolean;
            hasPrevious: boolean;
        };
    }>;
    findOne(id: string): Promise<StudentResponseDto>;
    update(id: string, updateStudentDto: UpdateStudentDto): Promise<StudentResponseDto>;
    remove(id: string): Promise<void>;
    getStats(): Promise<{
        total: number;
        activeStudents: number;
        graduatedStudents: number;
        averageAge: number;
        courseDistribution: any[];
        gradeDistribution: any[];
        recentEnrollments: number;
        completionRate: number;
    }>;
    archive(id: string): Promise<import("./entities/student.entity").Student>;
    bulkCreate(students: CreateStudentDto[]): Promise<import("./entities/student.entity").Student[]>;
    bulkDelete(ids: string[]): Promise<void>;
}
