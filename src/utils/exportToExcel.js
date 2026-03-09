import * as XLSX from 'xlsx';

export const exportToExcel = (data, filename) => {
  // Format data for Excel
  const formattedData = data.map(student => ({
    Name: student.name,
    Email: student.email,
    Age: student.age,
    Course: student.course,
    Grade: student.grade,
    'Enrollment Date': new Date(student.enrollmentDate).toLocaleDateString()
  }));

  // Create worksheet
  const ws = XLSX.utils.json_to_sheet(formattedData);
  
  // Set column widths
  const colWidths = [
    { wch: 20 }, // Name
    { wch: 30 }, // Email
    { wch: 10 }, // Age
    { wch: 20 }, // Course
    { wch: 10 }, // Grade
    { wch: 15 }  // Enrollment Date
  ];
  ws['!cols'] = colWidths;

  // Create workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Students');

  // Save file
  XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
};