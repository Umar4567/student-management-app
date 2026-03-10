"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const student_entity_1 = require("./entities/student.entity");
let StudentsService = class StudentsService {
    constructor(studentRepository) {
        this.studentRepository = studentRepository;
    }
    async create(createStudentDto) {
        const existingStudent = await this.studentRepository.findOne({
            where: { email: createStudentDto.email },
        });
        if (existingStudent) {
            throw new common_1.ConflictException('Student with this email already exists');
        }
        const student = this.studentRepository.create({
            ...createStudentDto,
            enrollmentDate: createStudentDto.enrollmentDate || new Date(),
        });
        return this.studentRepository.save(student);
    }
    async findAll(params) {
        const { page, limit, search, status, course, sortBy, sortOrder } = params;
        const skip = (page - 1) * limit;
        const where = {};
        if (status) {
            where.status = status;
        }
        if (course) {
            where.course = course;
        }
        if (search) {
            where.name = (0, typeorm_2.Like)(`%${search}%`);
        }
        const total = await this.studentRepository.count({ where });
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
    async findOne(id) {
        const student = await this.studentRepository.findOne({ where: { id } });
        if (!student) {
            throw new common_1.NotFoundException(`Student with ID ${id} not found`);
        }
        return student;
    }
    async update(id, updateStudentDto) {
        const student = await this.findOne(id);
        if (updateStudentDto.email && updateStudentDto.email !== student.email) {
            const existingStudent = await this.studentRepository.findOne({
                where: { email: updateStudentDto.email },
            });
            if (existingStudent) {
                throw new common_1.ConflictException('Student with this email already exists');
            }
        }
        Object.assign(student, updateStudentDto);
        return this.studentRepository.save(student);
    }
    async remove(id) {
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
        const ageResult = await this.studentRepository
            .createQueryBuilder('student')
            .select('AVG(student.age)', 'average')
            .getRawOne();
        const courseDistribution = await this.studentRepository
            .createQueryBuilder('student')
            .select('student.course', 'course')
            .addSelect('COUNT(*)', 'count')
            .groupBy('student.course')
            .getRawMany();
        const gradeDistribution = await this.studentRepository
            .createQueryBuilder('student')
            .select('student.grade', 'grade')
            .addSelect('COUNT(*)', 'count')
            .groupBy('student.grade')
            .getRawMany();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const recentEnrollments = await this.studentRepository.count({
            where: {
                enrollmentDate: (0, typeorm_2.Between)(thirtyDaysAgo, new Date()),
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
    async archive(id) {
        const student = await this.findOne(id);
        student.status = 'inactive';
        return this.studentRepository.save(student);
    }
    async bulkCreate(createStudentDtos) {
        const students = this.studentRepository.create(createStudentDtos);
        return this.studentRepository.save(students);
    }
    async bulkDelete(ids) {
        await this.studentRepository.delete({ id: (0, typeorm_2.In)(ids) });
    }
};
exports.StudentsService = StudentsService;
exports.StudentsService = StudentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(student_entity_1.Student)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], StudentsService);
//# sourceMappingURL=students.service.js.map