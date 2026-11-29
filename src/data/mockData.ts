import type { ClassInfo, Student, SmsTemplate } from '../types';

export const INITIAL_CLASSES: ClassInfo[] = [
  {
    id: 'play',
    name: 'Play Group',
    sections: [
      { id: 'starter', name: 'Starter', classId: 'play' },
      { id: 'play-d1', name: 'Play-D1', classId: 'play' },
      { id: 'play-d2', name: 'Play-D2', classId: 'play' },
    ],
  },
  {
    id: 'nur',
    name: 'Nursery',
    sections: [
      { id: 'nur-d1', name: 'Nur-D1', classId: 'nur' },
      { id: 'nur-d2', name: 'Nur-D2', classId: 'nur' },
    ],
  },
  {
    id: 'kg',
    name: 'Kindergarten (KG)',
    sections: [
      { id: 'kg-daisy', name: 'KG-Daisy', classId: 'kg' },
      { id: 'kg-tulip', name: 'KG-Tulip', classId: 'kg' },
    ],
  },
  {
    id: 'class-1',
    name: 'Class 1',
    sections: [
      { id: 'c1-sec-a', name: 'Section A (Morning)', classId: 'class-1' },
      { id: 'c1-sec-b', name: 'Section B (Day)', classId: 'class-1' },
    ],
  },
  {
    id: 'class-2',
    name: 'Class 2',
    sections: [
      { id: 'c2-sec-a', name: 'Section A', classId: 'class-2' },
      { id: 'c2-sec-b', name: 'Section B', classId: 'class-2' },
    ],
  },
  {
    id: 'teachers',
    name: 'Staff & Teachers',
    sections: [
      { id: 'all-teachers', name: 'ALL TEACHERS', classId: 'teachers' },
      { id: 'faculty-primary', name: 'Primary Faculty', classId: 'teachers' },
      { id: 'admin-staff', name: 'Admin Staff', classId: 'teachers' },
    ],
  },
];

// Helper to generate dynamic dates relative to current execution date
export const getRelativeDob = (daysOffset: number, birthYear: number = 2017): string => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${birthYear}-${mm}-${dd}`;
};

export const INITIAL_STUDENTS: Student[] = [
  // Starter Section (Matches screenshot students)
  {
    headerId: '27786',
    id: '2606093807',
    name: 'JULAYBIB MUHAMMAD',
    mobile: '8801749421005',
    guardianName: 'Dr. Muhammad Tariq',
    className: 'Play Group',
    section: 'Starter',
    roll: '01',
    status: 'active',
    dob: getRelativeDob(0, 2017), // Celebrating Today!
  },
  {
    headerId: '27815',
    id: '2606253836',
    name: 'IFZA MARIYAM ISLAM',
    mobile: '8801786377188',
    guardianName: 'Engr. Saiful Islam',
    className: 'Play Group',
    section: 'Starter',
    roll: '02',
    status: 'active',
    dob: getRelativeDob(1, 2017), // Tomorrow (+1 day)
  },
  {
    headerId: '28912',
    id: '2607203939',
    name: 'SHAH IHAN AHMED',
    mobile: '8801755555338',
    guardianName: 'Shahriar Ahmed',
    className: 'Play Group',
    section: 'Starter',
    roll: '03',
    status: 'active',
    dob: getRelativeDob(2, 2016), // In 2 days
  },
  {
    headerId: '28973',
    id: '2609074000',
    name: 'YAZDAAN MANZOOR',
    mobile: '8801613677566',
    guardianName: 'Manzoor Rahman',
    className: 'Play Group',
    section: 'Starter',
    roll: '04',
    status: 'active',
    dob: getRelativeDob(3, 2017), // In 3 days
  },
  {
    headerId: '28980',
    id: '2609124012',
    name: 'AYRA NOOR MAHMUD',
    mobile: '8801711223344',
    guardianName: 'Mahmudul Hasan',
    className: 'Play Group',
    section: 'Starter',
    roll: '05',
    status: 'active',
    dob: getRelativeDob(5, 2018), // In 5 days
  },
  {
    headerId: '28995',
    id: '2609304033',
    name: 'ZAYAN AL KABIR',
    mobile: '8801819876543',
    guardianName: 'Kabirul Islam',
    className: 'Play Group',
    section: 'Starter',
    roll: '06',
    status: 'active',
    dob: getRelativeDob(7, 2018), // In 7 days
  },

  // Play-D1
  {
    headerId: '27101',
    id: '2601112233',
    name: 'AARIZ RAHMAN',
    mobile: '8801723456789',
    guardianName: 'Ziaur Rahman',
    className: 'Play Group',
    section: 'Play-D1',
    roll: '01',
    status: 'active',
    dob: getRelativeDob(12, 2017),
  },
  {
    headerId: '27102',
    id: '2601112244',
    name: 'INAYA JAHAN',
    mobile: '8801834567890',
    guardianName: 'Kamrul Hasan',
    className: 'Play Group',
    section: 'Play-D1',
    roll: '02',
    status: 'active',
    dob: getRelativeDob(18, 2017),
  },
  {
    headerId: '27103',
    id: '2601112255',
    name: 'RAYAN HOSSAIN',
    mobile: '8801945678901',
    guardianName: 'Farhad Hossain',
    className: 'Play Group',
    section: 'Play-D1',
    roll: '03',
    status: 'active',
    dob: getRelativeDob(-5, 2016),
  },

  // Play-D2
  {
    headerId: '27201',
    id: '2602113311',
    name: 'MAHIR TAHSIN',
    mobile: '8801756789012',
    guardianName: 'Tahsin Alam',
    className: 'Play Group',
    section: 'Play-D2',
    roll: '01',
    status: 'active',
    dob: getRelativeDob(25, 2016),
  },
  {
    headerId: '27202',
    id: '2602113322',
    name: 'SAMIRA BINTE AMIN',
    mobile: '8801667890123',
    guardianName: 'Ruhul Amin',
    className: 'Play Group',
    section: 'Play-D2',
    roll: '02',
    status: 'active',
    dob: getRelativeDob(4, 2017),
  },

  // Nur-D1
  {
    headerId: '28101',
    id: '2603114401',
    name: 'TAHSIN ZAMAN',
    mobile: '8801778901234',
    guardianName: 'Asad Zaman',
    className: 'Nursery',
    section: 'Nur-D1',
    roll: '01',
    status: 'active',
    dob: getRelativeDob(0, 2016), // Also celebrating today!
  },
  {
    headerId: '28102',
    id: '2603114402',
    name: 'FARHAN SADIK',
    mobile: '8801889012345',
    guardianName: 'Rafiqul Sadik',
    className: 'Nursery',
    section: 'Nur-D1',
    roll: '02',
    status: 'active',
    dob: getRelativeDob(1, 2016),
  },
  {
    headerId: '28103',
    id: '2603114403',
    name: 'NAWAL FARIHA',
    mobile: '8801990123456',
    guardianName: 'Ferdous Wahid',
    className: 'Nursery',
    section: 'Nur-D1',
    roll: '03',
    status: 'active',
  },

  // Nur-D2
  {
    headerId: '28201',
    id: '2604115501',
    name: 'IBRAHIM KHALIL',
    mobile: '8801551234567',
    guardianName: 'Khalilur Rahman',
    className: 'Nursery',
    section: 'Nur-D2',
    roll: '01',
    status: 'active',
  },
  {
    headerId: '28202',
    id: '2604115502',
    name: 'WANIYA AFROZE',
    mobile: '8801662345678',
    guardianName: 'Tanvir Afroze',
    className: 'Nursery',
    section: 'Nur-D2',
    roll: '02',
    status: 'active',
  },

  // KG-Daisy
  {
    headerId: '29101',
    id: '2605116601',
    name: 'MOHAMMAD AYAZ',
    mobile: '8801773456789',
    guardianName: 'Nazmul Haque',
    className: 'Kindergarten (KG)',
    section: 'KG-Daisy',
    roll: '01',
    status: 'active',
  },
  {
    headerId: '29102',
    id: '2605116602',
    name: 'ANAHITA CHOWDHURY',
    mobile: '8801884567890',
    guardianName: 'Anwar Chowdhury',
    className: 'Kindergarten (KG)',
    section: 'KG-Daisy',
    roll: '02',
    status: 'active',
  },

  // Class 1 - Section A
  {
    headerId: '30101',
    id: '2606117701',
    name: 'SAMIUL BASHAR',
    mobile: '8801795678901',
    guardianName: 'Bashir Ahmed',
    className: 'Class 1',
    section: 'Section A (Morning)',
    roll: '01',
    status: 'active',
  },
  {
    headerId: '30102',
    id: '2606117702',
    name: 'MEHJABIN AKTER',
    mobile: '8801916789012',
    guardianName: 'Akhtaruzzaman',
    className: 'Class 1',
    section: 'Section A (Morning)',
    roll: '02',
    status: 'active',
  },

  // Teachers
  {
    headerId: '10001',
    id: 'T-2024-001',
    name: 'MRS. SHABANA RAHMAN (HEADMISTRESS)',
    mobile: '8801710000001',
    guardianName: 'Faculty Dean',
    className: 'Staff & Teachers',
    section: 'ALL TEACHERS',
    roll: 'FAC-01',
    status: 'active',
  },
  {
    headerId: '10002',
    id: 'T-2024-002',
    name: 'MR. ASHRAFUL ALAM (VICE PRINCIPAL)',
    mobile: '8801710000002',
    guardianName: 'Academic Head',
    className: 'Staff & Teachers',
    section: 'ALL TEACHERS',
    roll: 'FAC-02',
    status: 'active',
  },
  {
    headerId: '10003',
    id: 'T-2024-003',
    name: 'MS. NUSRAT JAHAN (CLASS TEACHER - STARTER)',
    mobile: '8801710000003',
    guardianName: 'Early Years Coordinator',
    className: 'Staff & Teachers',
    section: 'ALL TEACHERS',
    roll: 'FAC-03',
    status: 'active',
  },
];

export const INITIAL_TEMPLATES: SmsTemplate[] = [
  {
    id: 'tpl-1',
    title: 'Emergency School Closure Notice',
    category: 'emergency',
    body: 'Dear Guardian, Please be informed that BSS School will remain closed tomorrow due to unavoidable circumstances. Online classes will follow the normal timetable.',
  },
  {
    id: 'tpl-2',
    title: 'Monthly Tuition Fee Reminder',
    category: 'fee',
    body: 'Dear Parent of {StudentName} (ID: {StudentID}), your monthly school tuition fee for current term is due. Kindly clear the dues by 10th of this month. Thank you.',
  },
  {
    id: 'tpl-3',
    title: 'Parent-Teacher Meeting (PTM)',
    category: 'general',
    body: 'Respected Guardian, The Parent-Teacher Meeting for {Class} ({Section}) will be held this Saturday from 9:00 AM to 1:00 PM. Your presence is cordially requested.',
  },
  {
    id: 'tpl-4',
    title: 'Student Absence Notification',
    category: 'attendance',
    body: 'Dear Guardian, {StudentName} (Roll: {Roll}) was marked absent from class today without prior leave application. Please contact school office if unauthorized.',
  },
  {
    id: 'tpl-5',
    title: 'Term Exam Schedule Released',
    category: 'exam',
    body: 'Dear Guardian, The upcoming Term Examination routine and syllabus have been published on the school portal. Exams commence from next Sunday. BSS School.',
  },
  {
    id: 'tpl-6',
    title: 'Holiday Greetings (Eid / Puja / New Year)',
    category: 'general',
    body: 'BSS School wishes a joyous holiday to {StudentName} and family! Classes will resume on schedule after the vacation.',
  },
];

export const AVAILABLE_GROUPS = [
  'ALL TEACHER',
  'Play-D1',
  'Play-D2',
  'Nur-D1',
  'Starter',
  'Nur-D2',
  'KG-Daisy',
  'KG-Tulip',
  'Class 1-A',
  'Class 1-B',
  'Class 2-A',
  'Class 2-B',
];
