import type {
  DownloadRecord,
  NotificationItem,
  ReportItem,
  ResourceReview,
  StudyResource,
  UserProfile,
} from '../types';

export const DEFAULT_AVATAR_URL = '/src/assets/images/student_avatar_default_1795805195873.jpg';
export const HERO_LIBRARY_IMAGE = '/src/assets/images/campus_study_hero_1795805195562.jpg';

function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

/**
 * Generates a valid downloadable PDF Blob URL on the client for demo documents
 * so both preview and download work offline without external URLs.
 */
export function createDemoPdfUrl(resource: Pick<StudyResource, 'title' | 'subject' | 'subjectCode' | 'category' | 'college' | 'branch' | 'semester' | 'uploaderName' | 'description' | 'previewHighlights'>): string {
  const lines: string[] = [
    `CampusNotes - Academic Study Resource`,
    `Title: ${resource.title}`,
    `Subject: ${resource.subject} (${resource.subjectCode || 'Core'})`,
    `Category: ${resource.category} | Semester ${resource.semester}`,
    `College: ${resource.college}`,
    `Branch: ${resource.branch}`,
    `Contributor: ${resource.uploaderName}`,
    `------------------------------------------------------------`,
    `Overview:`,
    resource.description.slice(0, 95),
    resource.description.slice(95, 190),
    `------------------------------------------------------------`,
    `Key Topics Included:`,
    ...(resource.previewHighlights && resource.previewHighlights.length > 0
      ? resource.previewHighlights.map((item, idx) => `${idx + 1}. ${item}`)
      : [
          '1. Core concepts, definitions, and syllabus alignment',
          '2. Worked examples and step-by-step derivations',
          '3. Revision checklist for semester examinations',
        ]),
  ].filter(Boolean);

  const textOps = lines
    .map((line, i) => {
      const y = 760 - i * 24;
      const fontSize = i === 0 ? 15 : i === 1 ? 13 : 10.5;
      return `BT /F1 ${fontSize} Tf 52 ${y} Td (${escapePdfText(line.slice(0, 88))}) Tj ET`;
    })
    .join('\n');

  const stream = `${textOps}\n`;
  const objects: string[] = [];
  objects.push('1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj');
  objects.push('2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj');
  objects.push(
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj'
  );
  objects.push(`4 0 obj << /Length ${stream.length} >> stream\n${stream}endstream endobj`);
  objects.push('5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj');

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += `${obj}\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  return URL.createObjectURL(blob);
}

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'stu-1',
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@nit.edu',
    role: 'student',
    college: 'National Institute of Technology',
    course: 'B.Tech',
    branch: 'Computer Science',
    semester: 5,
    bio: 'Final-year CS undergraduate sharing clean lecture notes, OS summaries, and semester PYQ solutions.',
    avatarUrl: DEFAULT_AVATAR_URL,
    isActive: true,
    createdAt: '2026-08-12T09:30:00Z',
  },
  {
    id: 'adm-1',
    fullName: 'Dr. Meera Nair',
    email: 'admin@campusnotes.edu',
    role: 'admin',
    college: 'National Institute of Technology',
    course: 'B.Tech',
    branch: 'Computer Science',
    semester: 8,
    bio: 'CampusNotes Faculty Moderator & Repository Administrator.',
    avatarUrl: '',
    isActive: true,
    createdAt: '2026-07-01T08:00:00Z',
  },
  {
    id: 'stu-2',
    fullName: 'Priya Deshmukh',
    email: 'priya.d@coep.edu',
    role: 'student',
    college: 'College of Engineering Pune',
    course: 'B.Tech',
    branch: 'Information Technology',
    semester: 6,
    bio: 'Database Systems & Cloud Computing enthusiast.',
    avatarUrl: '',
    isActive: true,
    createdAt: '2026-09-02T11:15:00Z',
  },
  {
    id: 'stu-3',
    fullName: 'Rohan Verma',
    email: 'rohan.verma@dtu.edu',
    role: 'student',
    college: 'Delhi Technological University',
    course: 'B.Tech',
    branch: 'Electronics & Communication',
    semester: 4,
    bio: 'Digital Signal Processing & Embedded Lab contributor.',
    avatarUrl: '',
    isActive: true,
    createdAt: '2026-09-18T14:20:00Z',
  },
];

export const INITIAL_RESOURCES: StudyResource[] = [
  {
    id: 'res-1',
    title: 'Operating Systems Complete Unit 1–5 Revision Notes',
    description:
      'Concise, exam-focused lecture notes covering process scheduling, deadlocks, Banker algorithm, virtual memory paging, and disk scheduling with solved numericals.',
    subject: 'Operating Systems',
    subjectCode: 'CS-501',
    category: 'Notes',
    college: 'National Institute of Technology',
    course: 'B.Tech',
    branch: 'Computer Science',
    semester: 5,
    fileName: 'OS_Complete_Notes_Sem5.pdf',
    fileUrl: '',
    fileSizeBytes: 2480120,
    fileType: 'application/pdf',
    status: 'approved',
    downloadsCount: 342,
    avgRating: 4.8,
    reviewsCount: 2,
    uploaderId: 'stu-1',
    uploaderName: 'Aarav Sharma',
    createdAt: '2026-11-18T10:15:00Z',
    previewHighlights: [
      'CPU Scheduling algorithms comparison (FCFS, SJF, Round Robin, MLFQ)',
      'Deadlock prevention, avoidance & Banker algorithm step-by-step example',
      'Virtual Memory: Demand paging, TLB hit ratio & page replacement algorithms',
      'File system allocation & I/O disk arm scheduling numericals',
    ],
  },
  {
    id: 'res-2',
    title: 'Database Management Systems (DBMS) 2022–2025 Solved PYQs',
    description:
      'Last 4 years end-semester question papers with verified ER diagrams, SQL queries, B+ tree indexing steps, and normalization solutions up to BCNF.',
    subject: 'Database Management Systems',
    subjectCode: 'CS-402',
    category: 'PYQs',
    college: 'College of Engineering Pune',
    course: 'B.Tech',
    branch: 'Information Technology',
    semester: 4,
    fileName: 'DBMS_Solved_PYQs_2022_2025.pdf',
    fileUrl: '',
    fileSizeBytes: 3150400,
    fileType: 'application/pdf',
    status: 'approved',
    downloadsCount: 518,
    avgRating: 4.9,
    reviewsCount: 1,
    uploaderId: 'stu-2',
    uploaderName: 'Priya Deshmukh',
    createdAt: '2026-11-15T16:40:00Z',
    previewHighlights: [
      'ER-to-Relational schema mapping rules with university database case study',
      'Normalization: Functional dependencies, 3NF, BCNF decomposition proofs',
      'Transaction ACID properties, Conflict Serializability & Two-Phase Locking',
      '25+ complex SQL nested & window query solutions',
    ],
  },
  {
    id: 'res-3',
    title: 'Data Structures & Algorithms Lab Practical File (12 Programs)',
    description:
      'Complete lab manual with C++ source code, dry-run diagrams, time complexity analysis, and sample outputs for Trees, Graphs, AVL, and Dijkstra.',
    subject: 'Data Structures & Algorithms',
    subjectCode: 'CS-301',
    category: 'Practical Files',
    college: 'National Institute of Technology',
    course: 'B.Tech',
    branch: 'Computer Science',
    semester: 3,
    fileName: 'DSA_Lab_Practical_File_C++.pdf',
    fileUrl: '',
    fileSizeBytes: 1890000,
    fileType: 'application/pdf',
    status: 'approved',
    downloadsCount: 274,
    avgRating: 4.7,
    reviewsCount: 1,
    uploaderId: 'stu-1',
    uploaderName: 'Aarav Sharma',
    createdAt: '2026-11-11T09:05:00Z',
    previewHighlights: [
      'Exp 1–4: Linked Lists, Circular Queues & Infix-to-Postfix evaluation',
      'Exp 5–8: BST traversals, AVL rotations & Heap Sort implementation',
      'Exp 9–12: BFS/DFS, Kruskal MST & Dijkstra shortest path with outputs',
    ],
  },
  {
    id: 'res-4',
    title: 'Computer Networks Assignment 3 — TCP Congestion & Subnetting',
    description:
      'Detailed solutions for VLSM subnetting problems, ARP/ICMP packet flow, sliding window throughput calculations, and TCP Tahoe vs Reno congestion control.',
    subject: 'Computer Networks',
    subjectCode: 'CS-503',
    category: 'Assignments',
    college: 'Vellore Institute of Technology',
    course: 'B.Tech',
    branch: 'Computer Science',
    semester: 5,
    fileName: 'CN_Assignment3_Solutions.pdf',
    fileUrl: '',
    fileSizeBytes: 940500,
    fileType: 'application/pdf',
    status: 'approved',
    downloadsCount: 163,
    avgRating: 4.5,
    reviewsCount: 1,
    uploaderId: 'stu-2',
    uploaderName: 'Priya Deshmukh',
    createdAt: '2026-11-08T13:20:00Z',
    previewHighlights: [
      'CIDR & VLSM subnetting breakdown for Class B enterprise networks',
      'Go-Back-N vs Selective Repeat ARQ efficiency formulas & solved examples',
      'TCP Slow Start, AIMD & Fast Retransmit state transitions',
    ],
  },
  {
    id: 'res-5',
    title: 'Signals & Systems Laplace & Z-Transform Formula Sheet',
    description:
      'High-yield 14-page formula handbook covering Fourier series, Laplace ROC properties, Z-transform pairs, and LTI system stability criteria.',
    subject: 'Signals & Systems',
    subjectCode: 'EC-401',
    category: 'Notes',
    college: 'Delhi Technological University',
    course: 'B.Tech',
    branch: 'Electronics & Communication',
    semester: 4,
    fileName: 'Signals_Systems_Formula_Handbook.pdf',
    fileUrl: '',
    fileSizeBytes: 1420000,
    fileType: 'application/pdf',
    status: 'approved',
    downloadsCount: 205,
    avgRating: 4.6,
    reviewsCount: 0,
    uploaderId: 'stu-3',
    uploaderName: 'Rohan Verma',
    createdAt: '2026-11-04T18:10:00Z',
    previewHighlights: [
      'Continuous-time Fourier Transform pairs & Parseval energy theorem',
      'Bilateral Laplace Transform & Region of Convergence (ROC) rules',
      'Discrete-time Z-Transform poles/zeros & causality conditions',
    ],
  },
  {
    id: 'res-6',
    title: 'Machine Learning Mid-Sem & End-Sem Question Bank (2023–2025)',
    description:
      'Curated PYQs covering Linear/Logistic Regression, Bias-Variance tradeoff, SVM kernels, Decision Trees, and K-Means clustering derivations.',
    subject: 'Machine Learning',
    subjectCode: 'AI-601',
    category: 'PYQs',
    college: 'Vellore Institute of Technology',
    course: 'B.Tech',
    branch: 'Data Science & AI',
    semester: 6,
    fileName: 'ML_Question_Bank_2023_2025.pdf',
    fileUrl: '',
    fileSizeBytes: 2110000,
    fileType: 'application/pdf',
    status: 'approved',
    downloadsCount: 389,
    avgRating: 4.9,
    reviewsCount: 1,
    uploaderId: 'stu-2',
    uploaderName: 'Priya Deshmukh',
    createdAt: '2026-10-29T11:50:00Z',
    previewHighlights: [
      'Gradient Descent & Regularization (Ridge L2 vs Lasso L1) proofs',
      'Information Gain, Gini Impurity & Random Forest ensemble questions',
      'ROC-AUC, Precision-Recall & Cross-Validation numericals',
    ],
  },
  {
    id: 'res-7',
    title: 'Software Engineering UML & Agile Sprint Case Study',
    description:
      'Pending moderation upload: Complete SRS template, Use Case, Sequence, and Class diagrams for an academic library management system.',
    subject: 'Software Engineering',
    subjectCode: 'CS-504',
    category: 'Assignments',
    college: 'National Institute of Technology',
    course: 'B.Tech',
    branch: 'Computer Science',
    semester: 5,
    fileName: 'SE_UML_Agile_CaseStudy.pdf',
    fileUrl: '',
    fileSizeBytes: 1750000,
    fileType: 'application/pdf',
    status: 'pending',
    downloadsCount: 0,
    avgRating: 0,
    reviewsCount: 0,
    uploaderId: 'stu-3',
    uploaderName: 'Rohan Verma',
    createdAt: '2026-11-26T15:30:00Z',
    previewHighlights: [
      'IEEE 830 Software Requirements Specification (SRS) structure',
      'Use Case, Activity, Sequence & ER diagrams',
      'COCOMO effort estimation & Scrum sprint velocity worksheet',
    ],
  },
  {
    id: 'res-8',
    title: 'Engineering Mathematics III — Partial Differential Equations Notes',
    description:
      'Pending review: Lecture notes on Fourier Series, Heat & Wave equations, and Method of Separation of Variables with 18 solved problems.',
    subject: 'Engineering Mathematics III',
    subjectCode: 'MA-301',
    category: 'Notes',
    college: 'Delhi Technological University',
    course: 'B.Tech',
    branch: 'Mechanical Engineering',
    semester: 3,
    fileName: 'Math3_PDE_Lecture_Notes.pdf',
    fileUrl: '',
    fileSizeBytes: 2890000,
    fileType: 'application/pdf',
    status: 'pending',
    downloadsCount: 0,
    avgRating: 0,
    reviewsCount: 0,
    uploaderId: 'stu-1',
    uploaderName: 'Aarav Sharma',
    createdAt: '2026-11-27T08:45:00Z',
    previewHighlights: [
      'Formation of PDEs and Lagrange linear equations',
      'One-dimensional Heat & Wave equation boundary value problems',
      'Half-range Sine and Cosine Fourier series expansions',
    ],
  },
];

export const INITIAL_REVIEWS: ResourceReview[] = [
  {
    id: 'rev-1',
    resourceId: 'res-1',
    userId: 'stu-2',
    userName: 'Priya Deshmukh',
    rating: 5,
    comment: 'Super clear Banker algorithm steps—helped me finish Unit 3 revision in one evening.',
    createdAt: '2026-11-20T14:00:00Z',
  },
  {
    id: 'rev-2',
    resourceId: 'res-1',
    userId: 'stu-3',
    userName: 'Rohan Verma',
    rating: 5,
    comment: 'Clean diagrams for page replacement policies. Highly recommended before mid-sems.',
    createdAt: '2026-11-22T09:15:00Z',
  },
  {
    id: 'rev-3',
    resourceId: 'res-2',
    userId: 'stu-1',
    userName: 'Aarav Sharma',
    rating: 5,
    comment: 'Exact semester pattern with well-explained BCNF decomposition.',
    createdAt: '2026-11-19T18:30:00Z',
  },
  {
    id: 'rev-4',
    resourceId: 'res-3',
    userId: 'stu-2',
    userName: 'Priya Deshmukh',
    rating: 5,
    comment: 'Every C++ program compiled cleanly and includes complexity tables.',
    createdAt: '2026-11-14T11:00:00Z',
  },
  {
    id: 'rev-5',
    resourceId: 'res-4',
    userId: 'stu-3',
    userName: 'Rohan Verma',
    rating: 4,
    comment: 'VLSM table format is easy to follow.',
    createdAt: '2026-11-10T16:45:00Z',
  },
  {
    id: 'rev-6',
    resourceId: 'res-6',
    userId: 'stu-1',
    userName: 'Aarav Sharma',
    rating: 5,
    comment: 'Great coverage of SVM margins and decision tree entropy calculations.',
    createdAt: '2026-11-05T12:20:00Z',
  },
];

export const INITIAL_DOWNLOADS: DownloadRecord[] = [
  {
    id: 'dl-1',
    userId: 'stu-1',
    resourceId: 'res-2',
    resourceTitle: 'Database Management Systems (DBMS) 2022–2025 Solved PYQs',
    subject: 'Database Management Systems',
    category: 'PYQs',
    fileSizeBytes: 3150400,
    downloadedAt: '2026-11-25T17:10:00Z',
  },
  {
    id: 'dl-2',
    userId: 'stu-1',
    resourceId: 'res-6',
    resourceTitle: 'Machine Learning Mid-Sem & End-Sem Question Bank (2023–2025)',
    subject: 'Machine Learning',
    category: 'PYQs',
    fileSizeBytes: 2110000,
    downloadedAt: '2026-11-23T11:30:00Z',
  },
  {
    id: 'dl-3',
    userId: 'stu-1',
    resourceId: 'res-4',
    resourceTitle: 'Computer Networks Assignment 3 — TCP Congestion & Subnetting',
    subject: 'Computer Networks',
    category: 'Assignments',
    fileSizeBytes: 940500,
    downloadedAt: '2026-11-21T09:45:00Z',
  },
];

export const INITIAL_REPORTS: ReportItem[] = [
  {
    id: 'rep-1',
    resourceId: 'res-4',
    resourceTitle: 'Computer Networks Assignment 3 — TCP Congestion & Subnetting',
    reporterId: 'stu-3',
    reporterName: 'Rohan Verma',
    reason: 'Formatting issue on Page 4',
    details: 'Question 4 subnet mask table looks slightly cropped on mobile view, please check.',
    status: 'open',
    createdAt: '2026-11-24T13:10:00Z',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    userId: 'stu-1',
    title: 'Resource Approved',
    message: 'Your upload "Operating Systems Complete Unit 1–5 Revision Notes" was approved and published.',
    type: 'success',
    isRead: false,
    createdAt: '2026-11-26T09:00:00Z',
  },
  {
    id: 'notif-2',
    userId: 'stu-1',
    title: 'New 5-Star Review',
    message: 'Rohan Verma reviewed your Operating Systems revision notes.',
    type: 'info',
    isRead: false,
    createdAt: '2026-11-22T09:20:00Z',
  },
  {
    id: 'notif-3',
    userId: 'adm-1',
    title: '2 Uploads Awaiting Review',
    message: 'New study materials are queued in the Admin Moderation panel.',
    type: 'warning',
    isRead: false,
    createdAt: '2026-11-27T08:50:00Z',
  },
];
