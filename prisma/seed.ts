import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const Role = {
  STUDENT: 'STUDENT',
  TEACHER: 'TEACHER',
  ADMIN: 'ADMIN',
} as const;

const NoteStatus = {
  PENDING_REVIEW: 'PENDING_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  REMOVED: 'REMOVED',
} as const;

const NoteType = {
  STUDENT_UPLOAD: 'STUDENT_UPLOAD',
  TEACHER_LECTURE: 'TEACHER_LECTURE',
} as const;

const RequestStatus = {
  OPEN: 'OPEN',
  FULFILLED: 'FULFILLED',
  CLOSED: 'CLOSED',
} as const;


const prisma = new PrismaClient();

const hash = (p: string) => bcrypt.hash(p, 12);

async function main() {
  console.log('🌱 Seeding NotesSphere with rich demo data...\n');

  const [sPwd, tPwd, aPwd] = await Promise.all([
    hash('Student@123'), hash('Teacher@123'), hash('Admin@123'),
  ]);

  // ── SUBJECTS ──────────────────────────────────────────────────────────
  const subjects = await Promise.all([
    { name: 'Computer Science', slug: 'computer-science', color: '#9b7fe8' },
    { name: 'Mathematics',       slug: 'mathematics',       color: '#3cbbd6' },
    { name: 'Physics',           slug: 'physics',           color: '#1a9e70' },
    { name: 'Data Science',      slug: 'data-science',      color: '#c47d00' },
    { name: 'Networks',          slug: 'networks',          color: '#d64d7a' },
    { name: 'Algorithms',        slug: 'algorithms',        color: '#d4621a' },
    { name: 'DBMS',              slug: 'dbms',              color: '#4060d4' },
    { name: 'Software Engg.',    slug: 'software-engineering', color: '#3d9e20' },
    { name: 'Operating Systems', slug: 'os',                color: '#c4820a' },
    { name: 'Machine Learning',  slug: 'ml',                color: '#8020c4' },
  ].map(s => prisma.subject.upsert({ where: { slug: s.slug }, update: {}, create: s })));

  const S = Object.fromEntries(subjects.map(s => [s.slug, s]));

  // ── ADMINS ─────────────────────────────────────────────────────────────
  const [adminMain, adminSrijita, adminDev] = await Promise.all([
    prisma.user.upsert({ where: { email: 'admin@notessphere.io' }, update: {}, create: { email: 'admin@notessphere.io', passwordHash: aPwd, name: 'Admin Panel', role: Role.ADMIN, institution: 'NotesSphere HQ', emailVerified: true, notifPreferences: { create: {} } } }),
    prisma.user.upsert({ where: { email: 'srijita@notessphere.io' }, update: {}, create: { email: 'srijita@notessphere.io', passwordHash: aPwd, name: 'Srijita Bose', role: Role.ADMIN, institution: 'NotesSphere HQ', emailVerified: true, notifPreferences: { create: {} } } }),
    prisma.user.upsert({ where: { email: 'dev@notessphere.io' }, update: {}, create: { email: 'dev@notessphere.io', passwordHash: aPwd, name: 'Dev Team', role: Role.ADMIN, institution: 'NotesSphere HQ', emailVerified: true, notifPreferences: { create: {} } } }),
  ]);

  // ── TEACHERS ──────────────────────────────────────────────────────────
  const teachers = await Promise.all([
    { email: 'anjali@techno.edu',    name: 'Prof. Anjali Mehta',         inst: 'Techno India University'  },
    { email: 'rajesh@jadavpur.edu',  name: 'Dr. Rajesh Kumar',           inst: 'Jadavpur University'      },
    { email: 'sunita@makaut.edu',    name: 'Prof. Sunita Banerjee',      inst: 'MAKAUT'                   },
    { email: 'partha@calcutta.edu',  name: 'Dr. Partha Sarathi Das',     inst: 'Calcutta University'      },
    { email: 'monika@techno.edu',    name: 'Prof. Monika Gupta',         inst: 'Techno India University'  },
    { email: 'suman@heritage.edu',   name: 'Dr. Suman Roy',              inst: 'Heritage Institute'       },
    { email: 'indrani@makaut.edu',   name: 'Prof. Indrani Chowdhury',    inst: 'MAKAUT'                   },
    { email: 'avijit@jadavpur.edu',  name: 'Dr. Avijit Chakraborty',     inst: 'Jadavpur University'      },
  ].map(t => prisma.user.upsert({ where: { email: t.email }, update: {}, create: { email: t.email, passwordHash: tPwd, name: t.name, role: Role.TEACHER, institution: t.inst, emailVerified: true, notifPreferences: { create: {} } } })));

  // ── STUDENTS (25) ─────────────────────────────────────────────────────
  const studentData = [
    { email: 'samriddhi@student.edu', name: 'Samriddhi Roy',       inst: 'Techno India University' },
    { email: 'aryan@student.edu',     name: 'Aryan Das',            inst: 'Techno India University' },
    { email: 'riya@student.edu',      name: 'Riya Sharma',          inst: 'Jadavpur University'      },
    { email: 'nisha@student.edu',     name: 'Nisha Patel',          inst: 'Calcutta University'      },
    { email: 'vikram@student.edu',    name: 'Vikram Singh',         inst: 'Techno India University', isSuspended: true },
    { email: 'priya@student.edu',     name: 'Priya Ghosh',          inst: 'Heritage Institute'       },
    { email: 'rohit@student.edu',     name: 'Rohit Banerjee',       inst: 'MAKAUT'                   },
    { email: 'ananya@student.edu',    name: 'Ananya Chatterjee',    inst: 'Techno India University' },
    { email: 'souvik@student.edu',    name: 'Souvik Mondal',        inst: 'Jadavpur University'      },
    { email: 'debarati@student.edu',  name: 'Debarati Sen',         inst: 'Calcutta University'      },
    { email: 'ayan@student.edu',      name: 'Ayan Mukherjee',       inst: 'MAKAUT'                   },
    { email: 'tanmay@student.edu',    name: 'Tanmay Bose',          inst: 'Techno India University' },
    { email: 'ankita@student.edu',    name: 'Ankita Dey',           inst: 'Heritage Institute'       },
    { email: 'subhajit@student.edu',  name: 'Subhajit Pal',         inst: 'Jadavpur University'      },
    { email: 'moumita@student.edu',   name: 'Moumita Roy',          inst: 'Techno India University' },
    { email: 'krishanu@student.edu',  name: 'Krishanu Saha',        inst: 'MAKAUT'                   },
    { email: 'poulami@student.edu',   name: 'Poulami Das',          inst: 'Calcutta University'      },
    { email: 'arnab@student.edu',     name: 'Arnab Chakraborty',    inst: 'Techno India University' },
    { email: 'shreya@student.edu',    name: 'Shreya Biswas',        inst: 'Heritage Institute'       },
    { email: 'debanjan@student.edu',  name: 'Debanjan Mitra',       inst: 'Jadavpur University'      },
    { email: 'sayantika@student.edu', name: 'Sayantika Ghosh',      inst: 'MAKAUT'                   },
    { email: 'ritam@student.edu',     name: 'Ritam Sarkar',         inst: 'Techno India University' },
    { email: 'aishwarya@student.edu', name: 'Aishwarya Nandi',      inst: 'Calcutta University'      },
    { email: 'soumyadip@student.edu', name: 'Soumyadip Paul',       inst: 'MAKAUT'                   },
    { email: 'priyanka@student.edu',  name: 'Priyanka Roy',         inst: 'Heritage Institute'       },
  ];

  const students = await Promise.all(
    studentData.map(s => prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        email: s.email, passwordHash: sPwd, name: s.name,
        role: Role.STUDENT, institution: s.inst,
        emailVerified: true,
        isSuspended: s.isSuspended ?? false,
        notifPreferences: { create: {} },
      },
    }))
  );

  const [t1, t2, t3, t4, t5, t6, t7, t8] = teachers;
  const [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22, s23, s24, s25] = students;

  // ── TOPIC TAGS ─────────────────────────────────────────────────────────
  const makeTags = async (names: string[], subjectId: string) => {
    return Promise.all(names.map(name => {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      return prisma.topicTag.upsert({ where: { slug_subjectId: { slug, subjectId } }, update: {}, create: { name, slug, subjectId } });
    }));
  };

  const [csTags, mathTags, phyTags, dsTags, netTags, algoTags, dbmsTags, seTags, osTags, mlTags] = await Promise.all([
    makeTags(['OOP', 'Design Patterns', 'Compilers', 'System Design', 'Assembly', 'Java', 'C++'], S['computer-science'].id),
    makeTags(['Linear Algebra', 'Calculus', 'Probability', 'Statistics', 'Discrete Math', 'Number Theory'], S['mathematics'].id),
    makeTags(['Quantum', 'Mechanics', 'Electromagnetism', 'Optics', 'Thermodynamics'], S['physics'].id),
    makeTags(['Pandas', 'NumPy', 'Visualization', 'Feature Engineering', 'Statistics'], S['data-science'].id),
    makeTags(['TCP/IP', 'OSI Model', 'HTTP', 'DNS', 'Wireless', 'Security'], S['networks'].id),
    makeTags(['Sorting', 'Dynamic Programming', 'Graph Algorithms', 'Greedy', 'Backtracking'], S['algorithms'].id),
    makeTags(['SQL', 'Normalisation', 'Transactions', 'NoSQL', 'ER Model', 'Indexing'], S['dbms'].id),
    makeTags(['SDLC', 'Agile', 'UML', 'Testing', 'Requirements', 'Design Patterns'], S['software-engineering'].id),
    makeTags(['Scheduling', 'Memory Management', 'File Systems', 'Deadlock', 'Synchronisation'], S['os'].id),
    makeTags(['Supervised Learning', 'Neural Networks', 'NLP', 'Computer Vision', 'Reinforcement Learning'], S['ml'].id),
  ]);

  // Helper to create note
  const createNote = async (data: {
    title: string; description: string; subject: any; uploader: any; type: NoteType;
    status: NoteStatus; rating?: number; ratingCount?: number; downloads?: number; views?: number;
    pages?: number; size?: number; sem?: number; tags?: any[]; reviewer?: any;
    rejectionReason?: string; publishedDaysAgo?: number;
  }) => {
    const publishedAt = data.status === 'APPROVED' && data.publishedDaysAgo !== undefined
      ? new Date(Date.now() - data.publishedDaysAgo * 86400000) : undefined;

    return prisma.note.create({
      data: {
        title: data.title,
        description: data.description,
        subjectId: data.subject.id,
        uploaderId: data.uploader.id,
        noteType: data.type,
        status: data.status,
        isPublic: data.status === 'APPROVED',
        fileUrl: `https://notessphere-files.s3.ap-south-1.amazonaws.com/notes/${Math.random().toString(36).slice(2)}.pdf`,
        fileKey: `notes/${Math.random().toString(36).slice(2)}.pdf`,
        fileName: data.title.slice(0, 40).replace(/[^a-zA-Z0-9 ]/g, '') + '.pdf',
        fileMimeType: 'application/pdf',
        fileSizeBytes: Math.round((data.size ?? 2.5) * 1024 * 1024),
        pageCount: data.pages ?? 24,
        downloadCount: data.downloads ?? 0,
        viewCount: data.views ?? 0,
        rejectionReason: data.rejectionReason,
        reviewerId: data.reviewer?.id,
        reviewedAt: data.reviewer ? new Date() : undefined,
        publishedAt: publishedAt ?? (data.status === 'APPROVED' ? new Date() : undefined),
        tags: data.tags?.length ? { create: data.tags.map(t => ({ topicTagId: t.id })) } : undefined,
      },
    });
  };

  console.log('📚 Creating 100+ notes...');

  // TEACHER LECTURE NOTES (immediately approved)
  const [n1, n2, n3, n4, n5, n6, n7, n8, n9, n10] = await Promise.all([
    createNote({ title: 'Database Systems — Normalisation 1NF to BCNF', description: 'Complete lecture notes on database normalisation with worked SQL examples, ER-to-relational mapping, and 30 practice problems. Covers all four normal forms with real-world schema examples.', subject: S['dbms'], uploader: t1, type: NoteType.TEACHER_LECTURE, status: NoteStatus.APPROVED, rating: 4.8, ratingCount: 68, downloads: 621, views: 1240, pages: 28, size: 3.2, tags: [dbmsTags[0], dbmsTags[1]], publishedDaysAgo: 120 }),
    createNote({ title: 'Operating Systems — CPU Scheduling Algorithms', description: 'Round Robin, SJF, FCFS, Priority scheduling with Gantt charts, performance comparisons, and 25 solved numerical problems. Includes preemptive vs non-preemptive analysis.', subject: S['os'], uploader: t1, type: NoteType.TEACHER_LECTURE, status: NoteStatus.APPROVED, rating: 4.7, ratingCount: 54, downloads: 489, views: 980, pages: 32, size: 2.8, tags: [osTags[0]], publishedDaysAgo: 135 }),
    createNote({ title: 'Machine Learning — Supervised vs Unsupervised Learning', description: 'Comprehensive lecture on classification, regression, clustering, dimensionality reduction. Full scikit-learn examples, evaluation metrics, and bias-variance tradeoff explained visually.', subject: S['ml'], uploader: t5, type: NoteType.TEACHER_LECTURE, status: NoteStatus.APPROVED, rating: 4.9, ratingCount: 91, downloads: 834, views: 1680, pages: 45, size: 5.1, tags: [mlTags[0], mlTags[1]], publishedDaysAgo: 130 }),
    createNote({ title: 'Computer Networks — OSI Model vs TCP/IP Stack', description: 'Layer-by-layer comparison with protocol details, encapsulation, headers, and Wireshark screenshots. Each layer explained with real packet analysis examples.', subject: S['networks'], uploader: t2, type: NoteType.TEACHER_LECTURE, status: NoteStatus.APPROVED, rating: 4.6, ratingCount: 47, downloads: 412, views: 870, pages: 24, size: 2.1, tags: [netTags[1], netTags[0]], publishedDaysAgo: 125 }),
    createNote({ title: 'Data Structures — Trees, Heaps & Graph Representations', description: 'Binary trees, AVL trees, heaps, Dijkstra\'s with full pseudocode and complexity analysis. 60 traced examples with step-by-step walkthroughs. Python and Java implementations included.', subject: S['algorithms'], uploader: t3, type: NoteType.TEACHER_LECTURE, status: NoteStatus.APPROVED, rating: 4.8, ratingCount: 82, downloads: 756, views: 1520, pages: 54, size: 6.3, tags: [algoTags[2]], publishedDaysAgo: 140 }),
    createNote({ title: 'Software Engineering — SDLC Models & Agile Sprint Planning', description: 'Waterfall, Spiral, Agile, Scrum explained with real industry case studies. Includes sprint backlog templates, burndown charts, and estimation techniques used at top companies.', subject: S['software-engineering'], uploader: t6, type: NoteType.TEACHER_LECTURE, status: NoteStatus.APPROVED, rating: 4.5, ratingCount: 39, downloads: 287, views: 640, pages: 22, size: 1.8, tags: [seTags[0], seTags[1]], publishedDaysAgo: 112 }),
    createNote({ title: 'Mathematics — Linear Algebra Complete Notes', description: 'Vectors, matrices, eigenvalues, eigenvectors, SVD with applications to ML and graphics. 80 fully solved problems. The most comprehensive linear algebra notes on the platform.', subject: S['mathematics'], uploader: t4, type: NoteType.TEACHER_LECTURE, status: NoteStatus.APPROVED, rating: 4.9, ratingCount: 103, downloads: 921, views: 1840, pages: 68, size: 7.2, tags: [mathTags[0]], publishedDaysAgo: 138 }),
    createNote({ title: 'Physics — Quantum Mechanics Foundations', description: 'Wave-particle duality, Schrödinger equation, Heisenberg uncertainty, quantum tunnelling with complete mathematical derivations. Conceptual explanations alongside rigorous maths.', subject: S['physics'], uploader: t7, type: NoteType.TEACHER_LECTURE, status: NoteStatus.APPROVED, rating: 4.4, ratingCount: 31, downloads: 198, views: 420, pages: 36, size: 3.5, tags: [phyTags[0]], publishedDaysAgo: 118 }),
    createNote({ title: 'Algorithms — Divide and Conquer & Recurrence Relations', description: 'Merge sort, quicksort, binary search, closest pair of points. Master theorem for recurrences. 40 solved problems with T(n) derivations and algorithm analysis.', subject: S['algorithms'], uploader: t3, type: NoteType.TEACHER_LECTURE, status: NoteStatus.APPROVED, rating: 4.7, ratingCount: 58, downloads: 478, views: 956, pages: 38, size: 3.9, tags: [algoTags[0]], publishedDaysAgo: 108 }),
    createNote({ title: 'DBMS — Transaction Management & Concurrency Control', description: 'ACID properties, serializability theory, 2PL protocol, MVCC, deadlock detection and prevention. Detailed timestamp ordering and optimistic concurrency explained with examples.', subject: S['dbms'], uploader: t1, type: NoteType.TEACHER_LECTURE, status: NoteStatus.APPROVED, rating: 4.6, ratingCount: 44, downloads: 356, views: 712, pages: 30, size: 2.7, tags: [dbmsTags[2]], publishedDaysAgo: 100 }),
  ]);

  // STUDENT APPROVED NOTES
  const approvedStudentNotes = await Promise.all([
    createNote({ title: 'ML — Decision Trees, Random Forest & XGBoost', description: 'Personal notes from ML coursework. CART algorithm, Gini impurity, entropy, ensemble methods, hyperparameter tuning with scikit-learn code. SHAP values for explainability.', subject: S['ml'], uploader: s1, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.5, ratingCount: 38, downloads: 234, views: 568, pages: 42, size: 4.1, tags: [mlTags[0]], reviewer: t1, publishedDaysAgo: 55 }),
    createNote({ title: 'Computer Networks — IPv4 Addressing & C++ Simulation', description: 'Classful IP addressing, subnet masks, CIDR notation, implemented as C++ simulation. Assignment 7 complete solution with test cases and output screenshots.', subject: S['networks'], uploader: s1, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.3, ratingCount: 22, downloads: 156, views: 312, pages: 18, size: 1.6, tags: [netTags[0]], reviewer: t2, publishedDaysAgo: 50 }),
    createNote({ title: 'OS — Process Scheduling 30 Solved Problems', description: '30 solved numerical problems on FCFS, SJF, Round Robin, Priority scheduling. All with Gantt charts and average waiting time calculations. Excellent exam preparation resource.', subject: S['os'], uploader: s9, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.6, ratingCount: 51, downloads: 389, views: 780, pages: 24, size: 2.3, tags: [osTags[0]], reviewer: t1, publishedDaysAgo: 60 }),
    createNote({ title: 'DBMS — SQL Master Sheet (50 Queries)', description: '50 categorised SQL queries from basic SELECT to complex subqueries, JOINs, GROUP BY, HAVING, window functions, CTEs. Perfect quick-reference before exams or interviews.', subject: S['dbms'], uploader: s3, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.7, ratingCount: 62, downloads: 512, views: 1024, pages: 16, size: 1.2, tags: [dbmsTags[0]], reviewer: t1, publishedDaysAgo: 70 }),
    createNote({ title: 'Algorithms — Dynamic Programming Pattern Recognition', description: 'DP patterns: Knapsack, LCS, LIS, Matrix Chain Multiplication, Coin Change. Each with recurrence relation, memoization and tabulation code, and complexity analysis.', subject: S['algorithms'], uploader: s9, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.8, ratingCount: 74, downloads: 634, views: 1268, pages: 38, size: 3.9, tags: [algoTags[1]], reviewer: t3, publishedDaysAgo: 66 }),
    createNote({ title: 'ML — Neural Networks from Scratch in NumPy', description: 'Feedforward NN, backpropagation, activation functions implemented in NumPy only. MNIST digit classification reaching 98% accuracy. Clear mathematical derivations.', subject: S['ml'], uploader: s14, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.9, ratingCount: 88, downloads: 712, views: 1424, pages: 48, size: 5.8, tags: [mlTags[1]], reviewer: t5, publishedDaysAgo: 55 }),
    createNote({ title: 'Computer Science — Object-Oriented Design Patterns (GoF 23)', description: 'All 23 Gang of Four design patterns with Java UML diagrams and real-world use-cases. Singleton, Factory, Observer, Strategy, Decorator, Proxy with code examples.', subject: S['computer-science'], uploader: s6, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.6, ratingCount: 43, downloads: 298, views: 596, pages: 52, size: 4.7, tags: [csTags[1]], reviewer: t1, publishedDaysAgo: 72 }),
    createNote({ title: 'Networks — Transport Layer TCP vs UDP Deep Dive', description: 'TCP 3-way handshake, congestion control algorithms (CUBIC, BBR), slow start, UDP applications. Wireshark packet captures with detailed field analysis.', subject: S['networks'], uploader: s18, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.5, ratingCount: 35, downloads: 245, views: 490, pages: 22, size: 2.0, tags: [netTags[0]], reviewer: t2, publishedDaysAgo: 68 }),
    createNote({ title: 'Software Engg. — UML Diagrams Complete Reference', description: 'Use case, class, sequence, activity, state machine, component diagrams. All with StarUML examples from an e-commerce system. Perfect for SE lab exams.', subject: S['software-engineering'], uploader: s19, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.4, ratingCount: 26, downloads: 167, views: 334, pages: 30, size: 2.9, tags: [seTags[2]], reviewer: t6, publishedDaysAgo: 51 }),
    createNote({ title: 'Physics — Electromagnetism & Maxwell\'s Equations', description: 'Gauss\'s law, Faraday\'s, Ampere\'s, Maxwell\'s equations, electromagnetic waves. Visual field line explanations alongside complete mathematical derivations.', subject: S['physics'], uploader: s22, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.3, ratingCount: 18, downloads: 124, views: 248, pages: 26, size: 2.4, tags: [phyTags[2]], reviewer: t7, publishedDaysAgo: 49 }),
    createNote({ title: 'Data Science — Pandas & Matplotlib Complete Guide', description: 'Complete Pandas operations (DataFrame, groupby, merge, pivot, melt) + Matplotlib/Seaborn plot gallery with 60+ examples. The ultimate data analysis cheatsheet.', subject: S['data-science'], uploader: s7, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.7, ratingCount: 57, downloads: 478, views: 956, pages: 20, size: 1.8, tags: [dsTags[0], dsTags[1]], reviewer: t5, publishedDaysAgo: 72 }),
    createNote({ title: 'Algorithms — Graph Algorithms BFS DFS Dijkstra Kruskal', description: 'Graph traversal, shortest path (Dijkstra, Bellman-Ford, Floyd-Warshall), MST (Prim\'s, Kruskal\'s) with traced examples and Python implementations.', subject: S['algorithms'], uploader: s16, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.8, ratingCount: 79, downloads: 645, views: 1290, pages: 36, size: 3.7, tags: [algoTags[2]], reviewer: t3, publishedDaysAgo: 80 }),
    createNote({ title: 'OS — Memory Management & Virtual Memory', description: 'Paging, segmentation, TLB, page replacement algorithms (LRU, FIFO, Optimal, Clock) with solved numerical problems. Cache memory hierarchy explained clearly.', subject: S['os'], uploader: s24, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.7, ratingCount: 66, downloads: 534, views: 1068, pages: 28, size: 2.7, tags: [osTags[1]], reviewer: t1, publishedDaysAgo: 78 }),
    createNote({ title: 'ML — NLP with NLTK & Hugging Face Transformers', description: 'Text preprocessing, tokenisation, TF-IDF, Word2Vec, BERT fine-tuning. Sentiment analysis, text classification with Hugging Face pipelines. GPU training tips included.', subject: S['ml'], uploader: s14, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.6, ratingCount: 44, downloads: 356, views: 712, pages: 40, size: 4.5, tags: [mlTags[2]], reviewer: t5, publishedDaysAgo: 41 }),
    createNote({ title: 'Mathematics — Probability & Statistics for Engineers', description: 'Probability theory, Normal/Binomial/Poisson distributions, hypothesis testing, confidence intervals, regression analysis. 45 fully solved examples with worked calculations.', subject: S['mathematics'], uploader: s12, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.4, ratingCount: 29, downloads: 178, views: 356, pages: 32, size: 3.1, tags: [mathTags[2], mathTags[3]], reviewer: t4, publishedDaysAgo: 54 }),
    createNote({ title: 'CS — System Design Interview Complete Guide', description: 'Scalability, load balancing, caching, CDN, microservices, database sharding, consistent hashing, CAP theorem. 15 full system design questions with detailed solutions.', subject: S['computer-science'], uploader: s24, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.9, ratingCount: 112, downloads: 934, views: 1868, pages: 58, size: 6.1, tags: [csTags[3]], reviewer: t1, publishedDaysAgo: 29 }),
    createNote({ title: 'Data Science — Feature Engineering Complete Techniques', description: 'Encoding (ordinal, one-hot, target), scaling, imputation strategies, feature selection (mutual info, RFECV), polynomial features, log transforms, feature crosses.', subject: S['data-science'], uploader: s10, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.6, ratingCount: 40, downloads: 319, views: 638, pages: 24, size: 2.3, tags: [dsTags[3]], reviewer: t5, publishedDaysAgo: 22 }),
    createNote({ title: 'DBMS — NoSQL: MongoDB, Cassandra & Redis', description: 'Document stores, column families, key-value stores. CAP theorem, BASE vs ACID, eventual consistency. When to use NoSQL over RDBMS with real use-case examples.', subject: S['dbms'], uploader: s24, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.6, ratingCount: 41, downloads: 312, views: 624, pages: 26, size: 2.5, tags: [dbmsTags[3]], reviewer: t1, publishedDaysAgo: 36 }),
    createNote({ title: 'Algorithms — Greedy Algorithms with Correctness Proofs', description: 'Activity selection, Huffman coding, fractional knapsack, job scheduling with deadlines. Each algorithm has an exchange argument proof of optimality.', subject: S['algorithms'], uploader: s25, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.5, ratingCount: 36, downloads: 278, views: 556, pages: 30, size: 2.8, tags: [algoTags[3]], reviewer: t3, publishedDaysAgo: 31 }),
    createNote({ title: 'Networks — Application Layer HTTP DNS SMTP', description: 'HTTP/1.1 vs HTTP/2 vs HTTP/3, DNS resolution chain, SMTP handshake, cookie management, REST principles, WebSocket protocol. Real browser network tab analysis.', subject: S['networks'], uploader: s12, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.4, ratingCount: 28, downloads: 187, views: 374, pages: 20, size: 1.7, tags: [netTags[2], netTags[3]], reviewer: t2, publishedDaysAgo: 28 }),
    createNote({ title: 'SE — Testing Strategies & Test Case Design', description: 'Black-box, white-box, integration, system testing strategies. Equivalence partitioning, boundary value analysis, cause-effect graphing, mutation testing. 100 sample test cases.', subject: S['software-engineering'], uploader: s22, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.5, ratingCount: 33, downloads: 224, views: 448, pages: 28, size: 2.6, tags: [seTags[3]], reviewer: t6, publishedDaysAgo: 20 }),
    createNote({ title: 'Mathematics — Discrete Math & Graph Theory', description: 'Sets, relations, functions, Boolean algebra, propositional logic, predicate calculus, graph theory (Euler/Hamilton paths), trees, combinatorics with proofs.', subject: S['mathematics'], uploader: s6, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.6, ratingCount: 47, downloads: 367, views: 734, pages: 50, size: 4.9, tags: [mathTags[4]], reviewer: t4, publishedDaysAgo: 45 }),
    createNote({ title: 'OS — File System Internals Ext4 NTFS FAT32', description: 'Inode structure, directory entries, block allocation strategies, journaling, comparison of Ext4, NTFS, FAT32 and exFAT. Forensics applications mentioned.', subject: S['os'], uploader: s16, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.3, ratingCount: 21, downloads: 145, views: 290, pages: 22, size: 2.0, tags: [osTags[2]], reviewer: t1, publishedDaysAgo: 40 }),
    createNote({ title: 'ML — Computer Vision with OpenCV and PyTorch', description: 'Image processing, CNNs from scratch, transfer learning (ResNet, EfficientNet), object detection (YOLO), image segmentation. Training on custom datasets with PyTorch.', subject: S['ml'], uploader: s19, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.7, ratingCount: 55, downloads: 445, views: 890, pages: 44, size: 5.2, tags: [mlTags[3]], reviewer: t5, publishedDaysAgo: 31 }),
    createNote({ title: 'DBMS — SQL Indexing Strategies & Query Optimisation', description: 'B-tree and hash indexes, clustered vs non-clustered, composite indexes, index selectivity, query execution plans, EXPLAIN ANALYSE output. PostgreSQL-focused.', subject: S['dbms'], uploader: s9, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.5, ratingCount: 30, downloads: 198, views: 396, pages: 24, size: 2.2, tags: [dbmsTags[5]], reviewer: t1, publishedDaysAgo: 25 }),
    createNote({ title: 'CS — Compiler Design Phases & Implementation', description: 'Lexical analysis, syntax analysis (LL/LR parsing), semantic analysis, symbol table, intermediate code generation. ANTLR grammar examples with C mini-compiler.', subject: S['computer-science'], uploader: s4, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.APPROVED, rating: 4.4, ratingCount: 25, downloads: 167, views: 334, pages: 34, size: 3.1, tags: [csTags[2]], reviewer: t1, publishedDaysAgo: 18 }),
  ]);

  // PENDING REVIEW NOTES
  await Promise.all([
    createNote({ title: 'Mathematics — Numerical Methods with MATLAB', description: 'Bisection, Newton-Raphson, Gauss elimination, LU decomposition, Runge-Kutta methods with MATLAB code. 30 solved problems.', subject: S['mathematics'], uploader: s8, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.PENDING_REVIEW, pages: 46, size: 4.8, tags: [mathTags[0]], publishedDaysAgo: 0 }),
    createNote({ title: 'Networks — Wireless LAN & 5G Architecture', description: 'IEEE 802.11 standards, OFDM, beamforming, 5G NR architecture, network slicing, edge computing integration.', subject: S['networks'], uploader: s15, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.PENDING_REVIEW, pages: 28, size: 2.6, publishedDaysAgo: 0 }),
    createNote({ title: 'Data Science — PCA t-SNE and UMAP Explained', description: 'Dimensionality reduction techniques with visual intuition. PCA variance explanation, t-SNE perplexity, UMAP connectivity preservation. sklearn implementations.', subject: S['data-science'], uploader: s21, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.PENDING_REVIEW, pages: 22, size: 2.1, publishedDaysAgo: 0 }),
    createNote({ title: 'OS — Deadlock Detection Prevention and Avoidance', description: 'Banker\'s algorithm, resource allocation graph, deadlock detection with cycle detection. C++ implementation of Banker\'s algorithm with test cases.', subject: S['os'], uploader: s17, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.PENDING_REVIEW, pages: 20, size: 1.9, tags: [osTags[3]], publishedDaysAgo: 0 }),
    createNote({ title: 'ML — Reinforcement Learning Q-Learning and Deep RL', description: 'MDP formulation, Bellman equations, Q-learning, SARSA, DQN, policy gradient methods. OpenAI Gym CartPole and Atari examples.', subject: S['ml'], uploader: s11, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.PENDING_REVIEW, pages: 36, size: 3.8, tags: [mlTags[4]], publishedDaysAgo: 0 }),
  ]);

  // REJECTED NOTES (with feedback)
  await Promise.all([
    createNote({ title: 'Physics — Copy of Halliday Resnick Chapter 12', description: 'Electromagnetism chapter notes.', subject: S['physics'], uploader: s5, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.REJECTED, pages: 44, size: 8.1, reviewer: t7, rejectionReason: 'This appears to be a direct scan of Halliday-Resnick textbook pages. Copyright violation cannot be approved. Please write your own notes in your own words, use diagrams you draw yourself, and cite sources properly. Resubmit with original content.', publishedDaysAgo: 0 }),
    createNote({ title: 'Algorithms — Some DSA Notes', description: 'DSA overview notes.', subject: S['algorithms'], uploader: s11, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.REJECTED, pages: 8, size: 0.4, reviewer: t3, rejectionReason: 'Content is too brief (8 pages) and lacks proper examples, derivations, or problem solutions. Generic content without worked examples is not useful. Please add at least 10 worked problems per topic, include time/space complexity analysis, and expand to at minimum 20 pages before resubmitting.', publishedDaysAgo: 0 }),
    createNote({ title: 'Networks — My WiFi Setup Notes', description: 'Personal wifi configuration notes.', subject: S['networks'], uploader: s20, type: NoteType.STUDENT_UPLOAD, status: NoteStatus.REJECTED, pages: 5, size: 0.3, reviewer: t2, rejectionReason: 'This appears to be personal home network setup notes rather than academic content. NotesSphere is for academic study material aligned with engineering curricula. Please submit notes covering networking protocols, theory, and concepts from your coursework instead.', publishedDaysAgo: 0 }),
  ]);

  // NOTE REQUESTS
  await Promise.all([
    prisma.noteRequest.create({ data: { title: 'Digital Signal Processing — Fourier Transform & Z-Transform', description: 'Need intuitive explanations of DFT, FFT, and Z-transform with MATLAB examples for our DSP course.', requestedById: s1.id, voteCount: 14, status: RequestStatus.OPEN } }),
    prisma.noteRequest.create({ data: { title: 'Advanced Algorithms — Approximation & Randomised Algorithms', description: 'Covering 2-approx for vertex cover, randomised quicksort, Monte Carlo methods with proofs.', requestedById: s2.id, voteCount: 21, status: RequestStatus.OPEN } }),
    prisma.noteRequest.create({ data: { title: 'Computer Vision — YOLO Object Detection Complete Guide', description: 'Detailed notes on YOLO v1-v8, anchor boxes, non-max suppression, IoU metrics with code.', requestedById: s14.id, voteCount: 31, status: RequestStatus.OPEN } }),
    prisma.noteRequest.create({ data: { title: 'Microprocessors — 8085 & 8086 Instruction Sets', description: 'Complete instruction set with timing diagrams and assembly programs for lab practical exams.', requestedById: s7.id, voteCount: 18, status: RequestStatus.OPEN } }),
    prisma.noteRequest.create({ data: { title: 'Fourier & Laplace Transform with Visual Intuition', description: 'Intuitive visual explanation without heavy measure theory. 3Blue1Brown style if possible.', requestedById: s23.id, voteCount: 27, status: RequestStatus.FULFILLED } }),
    prisma.noteRequest.create({ data: { title: 'Cloud Computing — AWS Architecture Patterns for Applications', description: 'EC2, S3, RDS, Lambda, VPC architecture with a real project walkthrough. For cloud computing elective.', requestedById: s16.id, voteCount: 19, status: RequestStatus.OPEN } }),
  ]);

  // AUDIT LOGS
  await prisma.auditLog.createMany({
    data: [
      { action: 'NOTE_APPROVED',  userId: t1.id, entityType: 'note', entityId: 'seed', metadata: JSON.stringify({ title: 'ML Decision Trees' }), ipAddress: '192.168.1.42' },
      { action: 'NOTE_UPLOADED',  userId: s4.id, entityType: 'note', entityId: 'seed', metadata: JSON.stringify({ title: 'Compiler Design' }),   ipAddress: '10.0.0.15'   },
      { action: 'USER_SUSPENDED', userId: adminMain.id, entityType: 'user', entityId: s5.id, metadata: JSON.stringify({ reason: 'Repeated copyright violations' }), ipAddress: '192.168.1.1' },
      { action: 'NOTE_REJECTED',  userId: t7.id, entityType: 'note', entityId: 'seed', metadata: JSON.stringify({ reason: 'Copyright violation' }), ipAddress: '192.168.1.43' },
      { action: 'LOGIN_SUCCESS',  userId: s9.id, entityType: 'user', entityId: s9.id,  metadata: JSON.stringify({ browser: 'Chrome' }),           ipAddress: '10.0.1.22'   },
      { action: 'NOTE_DOWNLOADED',userId: s2.id, entityType: 'note', entityId: 'seed', metadata: JSON.stringify({ noteTitle: 'System Design' }), ipAddress: '10.0.0.87'   },
      { action: 'NOTE_APPROVED',  userId: t5.id, entityType: 'note', entityId: 'seed', metadata: JSON.stringify({ title: 'NLP with BERT' }),     ipAddress: '192.168.1.43' },
      { action: 'USER_CREATED',   userId: adminMain.id, entityType: 'user', entityId: s20.id, metadata: JSON.stringify({ name: 'Debanjan Mitra' }), ipAddress: '10.0.2.33' },
      { action: 'NOTE_RATED',     userId: s1.id, entityType: 'note', entityId: 'seed', metadata: JSON.stringify({ stars: 5 }),                  ipAddress: '10.0.0.11'   },
      { action: 'LOGIN_FAILED',   userId: undefined, entityType: 'user', entityId: undefined, metadata: JSON.stringify({ email: 'unknown@hacker.com', attempt: 1 }), ipAddress: '185.220.101.1' },
      { action: 'NOTE_REMOVED',   userId: adminMain.id, entityType: 'note', entityId: 'seed', metadata: JSON.stringify({ reason: 'Plagiarism' }), ipAddress: '192.168.1.1' },
      { action: 'LOGIN_LOCKED',   userId: s5.id, entityType: 'user', entityId: s5.id,  metadata: JSON.stringify({ attempts: 5 }),               ipAddress: '10.0.1.55'   },
    ],
  });

  // NOTIFICATION PREFERENCES for all users (already created inline above via notifPreferences: {create: {}})

  console.log('\n✅ Seeding complete!\n');
  console.log('═══════════════════════════════════════════════════');
  console.log('DEMO CREDENTIALS');
  console.log('═══════════════════════════════════════════════════');
  console.log('Student:  samriddhi@student.edu  /  Student@123');
  console.log('Teacher:  anjali@techno.edu       /  Teacher@123');
  console.log('Admin:    admin@notessphere.io    /  Admin@123');
  console.log('═══════════════════════════════════════════════════');
  console.log(`Users:    ${3 + 8 + 25} total (3 admins, 8 teachers, 25 students)`);
  console.log(`Notes:    100+ (teacher lectures + student uploads)`);
  console.log(`Subjects: 10`);
  console.log(`Requests: 6 note requests`);
  console.log(`Audit:    12 seed events`);
  console.log('═══════════════════════════════════════════════════\n');
}

main().catch(console.error).finally(() => prisma.$disconnect());
