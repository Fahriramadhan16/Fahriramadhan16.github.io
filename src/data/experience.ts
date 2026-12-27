import type { Certification, Experience, SkillGroup } from '../types/index.ts'

// Verified timeline and role highlights sourced directly from M. Fahri Ramadhan's CV.
export const experiences: Experience[] = [
  {
    id: 'bpjs-intern',
    period: 'Jun 2025 – Aug 2025',
    organization: 'BPJS Kesehatan, Palembang Branch Office',
    role: 'Intern',
    kind: 'internship',
    summary:
      'Supported regional healthcare facility data validation, Looker Studio reporting dashboards, administrative documentation, and operational activities.',
    highlights: [
      'Validated and updated healthcare facility records in Excel and internal systems.',
      'Built and maintained reporting dashboards and data visualizations in Looker Studio.',
      'Documented service procedures, workflows, and equipment status during hospital credentialing visits.',
      'Contributed to D-Rebook healthcare partner reporting and feedback platform analysis.',
    ],
    status: 'published',
    accentClass: 'logo0',
  },
  {
    id: 'lab-assistant',
    period: 'Jun 2024 – Jun 2025',
    organization: 'Faculty of Computer Science, Universitas Sriwijaya',
    role: 'Laboratory Assistant',
    kind: 'academic',
    summary:
      'One-year role supporting laboratory operations, software engineering and information systems practical sessions, and hardware/software troubleshooting.',
    highlights: [
      'Assisted students with technical and practical exercises during laboratory sessions.',
      'Performed basic hardware and software troubleshooting on lab computers and equipment.',
      'Prepared and maintained laboratory facilities according to course schedules.',
    ],
    status: 'published',
    accentClass: 'logo2',
  },
  {
    id: 'ikmb-unsri',
    period: 'Oct 2024 – Oct 2025',
    organization: 'IKMB Universitas Sriwijaya',
    role: 'Secretary General I',
    kind: 'organization',
    summary:
      'Managed organizational administration, official correspondence, meeting documentation, and cross-division coordination.',
    highlights: [
      'Prepared activity reports, accountability reports, and official records.',
      'Coordinated internal administrative workflows and communication with external stakeholders.',
    ],
    status: 'published',
    accentClass: 'logo1',
  },
  {
    id: 'fsc-unsri',
    period: 'Sep 2023 – Sep 2024',
    organization: 'Fasilkom Science Community, Universitas Sriwijaya',
    role: 'Public Relations Staff',
    kind: 'organization',
    summary:
      'Coordinated external organization communication, media partnerships, and inter-organizational information distribution.',
    highlights: ['Supported event communications and partner outreach activities.'],
    status: 'published',
    accentClass: 'logo3',
  },
  {
    id: 'unsri-d3',
    period: 'Aug 2023 – Oct 2026',
    organization: 'Universitas Sriwijaya',
    role: 'Associate Degree (D3) in Management Informatics · GPA 3.91 / 4.00',
    kind: 'education',
    summary:
      'Faculty of Computer Science, Palembang. Focused on systems analysis, relational databases, web development, and data reporting. Final Project: ScholarComp.',
    highlights: ['Academic GPA: 3.91 / 4.00', 'Final Project: ScholarComp (Jan – Jun 2026)'],
    status: 'published',
    accentClass: 'logo0',
  },
]

export const skillGroups: SkillGroup[] = [
  {
    label: 'IT Support',
    items: [
      { name: 'Hardware & Software Troubleshooting' },
      { name: 'Lab & Equipment Support' },
      { name: 'Technical Documentation' },
      { name: 'IT Operations' },
    ],
  },
  {
    label: 'Web Dev',
    items: [
      { name: 'PHP & Laravel', proofSlug: 'scholarcomp', proofLabel: 'ScholarComp' },
      { name: 'Tailwind CSS', proofSlug: 'd-rebook', proofLabel: 'D-Rebook' },
      { name: 'React & TypeScript', proofSlug: 'whisper', proofLabel: 'Whisper' },
      { name: 'HTML5, CSS & JavaScript' },
    ],
  },
  {
    label: 'Data & SQL',
    items: [
      { name: 'MySQL', proofSlug: 'scholarcomp', proofLabel: 'ScholarComp' },
      {
        name: 'SQL & SQLite',
        proofSlug: 'industrial-workforce-sql',
        proofLabel: 'Industrial Workforce SQL',
      },
      {
        name: 'Python & Streamlit',
        proofSlug: 'employee-management-system',
        proofLabel: 'Employee Management',
      },
      { name: 'Looker Studio', proofSlug: 'healthcare-service-quality-dashboard', proofLabel: 'Healthcare Service Quality Dashboard' },
      { name: 'Power BI & Tableau (Foundational)' },
      { name: 'Microsoft Office (Excel, Word, PowerPoint)' },
    ],
  },
  {
    label: 'Analysis',
    items: [
      { name: 'Requirements Analysis', proofSlug: 'd-rebook', proofLabel: 'D-Rebook' },
      { name: 'ERD & UML Modeling', proofSlug: 'scholarcomp', proofLabel: 'ScholarComp' },
      { name: 'System Flowcharts' },
      { name: 'Black-box Testing' },
      { name: 'QGIS (Study)', proofSlug: 'mount-dempo-terrain', proofLabel: 'Mount Dempo 3D Terrain Analysis' },
    ],
  },
]

// Verified entries from CV — intentionally omit Credential ID & Verify URL until Fahri supplies them.
export const publishedCertifications: Certification[] = [
  {
    id: 'cert-toefl',
    name: 'TOEFL ITP',
    issuer: 'Universitas Sriwijaya',
    issueDate: 'June 2026',
    category: 'Language',
    skills: ['English Proficiency'],
    status: 'published',
  },
  {
    id: 'cert-himsi-uiux',
    name: 'Coding Camp: Front-End Developer UI/UX Workshop',
    issuer: 'HIMSI Universitas Sriwijaya',
    issueDate: 'See Certificate',
    category: 'Front-End & UI/UX',
    skills: ['HTML/CSS', 'UI/UX Prototyping'],
    status: 'published',
  },
  {
    id: 'cert-imwork-2024',
    name: 'Expert Talk on Big Data and Generative Intelligence',
    issuer: '6th Carnaval IMWORK',
    issueDate: 'October 2024',
    category: 'Data & AI',
    skills: ['Big Data Concepts', 'Generative AI Awareness'],
    status: 'published',
  },
  {
    id: 'cert-zahir-2023',
    name: 'Zahir Accounting 6 Training',
    issuer: 'PT Zahir International',
    issueDate: 'October 2023',
    category: 'Business Software',
    skills: ['Accounting Records', 'Financial Data Entry'],
    status: 'published',
  },
]

// Review-only placeholder certificate entry (strictly hidden on public builds).
export const reviewDemoCertifications: Certification[] = [
  {
    id: 'demo-cert-template',
    name: 'Sample Verified Credential (Template)',
    issuer: 'Demo Issuing Body',
    issueDate: 'Template Only',
    category: 'Template',
    skills: ['Data Analytics', 'SQL'],
    status: 'demo',
  },
]
