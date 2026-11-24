export const contact = {
  email: 'bekievbek02@gmail.com',
  phone: { display: '010-8290-6032', href: 'tel:+821082906032' },
  kakaoTalkId: 'ulugbek_4245',
};

export const sections = [
  "About",
  "Services",
  "Projects",
  "Experience",
  "Contact",
] as const;
// Configure authentic document/profile URLs only.
export const links: Record<
  "resume" | "github" | "linkedin" | "email",
  string | null
> = {
  resume: null,
  github: "https://github.com/ulugbek-lab",
  linkedin: null,
  email: `mailto:${contact.email}`,
};

// Add authentic resume files under public/ and configure their URLs here.
// Existing `links.resume` remains the fallback for the English resume.
export const resumes: { english: string | null; korean: string | null } = {
  english: null,
  korean: null,
};

export const portrait = {
  src: '/profile/chris-photo.webp',
  alt: 'Portrait of the portfolio developer',
  objectPosition: '56% center',
};

export interface ExperienceEntry {
  id: string;
  organization: string;
  title: string;
  employmentType: string | null;
  location: string | null;
  /** Verified YYYY-MM dates. null endDate means a confirmed current position. */
  startDate: string;
  endDate: string | null;
  summary: string;
  achievements: string[];
  responsibilities: { title: string; points: string[] }[];
  /** IDs from src/data/technologies.ts. */
  technologies: string[];
}

export const background = {
  education: {
    institution: 'Dong-A University',
    completion: 'February 2026',
    description: 'Graduated in February 2026.',
  },
  // Supplied in the Phase 7 brief. Illustrative benchmarks are deliberately omitted.
  experience: [
    {
      id: 'furong-uptech', organization: 'FURONG UPTECH SOLUTION CO., LTD',
      title: 'Full-Stack Developer & AI Engineer', employmentType: null, location: null,
      startDate: '2024-05', endDate: '2026-06',
      summary: 'Full-stack application engineering spanning API reliability, computer-vision inference, and retrieval-augmented language-model workflows.',
      achievements: [],
      responsibilities: [
        { title: 'API performance optimization', points: ['Addressed repeated PostgreSQL and MongoDB reads and expensive GraphQL requests using Redis caching and optimized data-fetching workflows.'] },
        { title: 'Traffic & full-stack reliability', points: ['Implemented Redis-backed rate limiting and standardized NestJS / GraphQL API responses.', 'Aligned Next.js loading and error states with backend behavior to keep application feedback consistent.'] },
        { title: 'AI inference integration', points: ['Developed Python, PyTorch, and OpenCV workflows that connected computer-vision processing and inference outputs to application functionality.'] },
        { title: 'LLM & RAG engineering', points: ['Implemented embeddings, vector retrieval, and language-model workflows.', 'Worked with TinyLlama fine-tuning using LoRA / PEFT and compared generated outputs against a baseline.'] },
        { title: 'Deployment & security', points: ['Used Docker, JWT / session authentication, Multer, and Cloudinary for deployment and secure application file handling.'] },
      ],
      technologies: ['react','nextjs','typescript','nestjs','graphql','postgresql','mongodb','redis','python','pytorch','opencv','docker','jwt','cloudinary','fastapi','qdrant','lora'],
    },
    {
      id: 'nextbrain', organization: 'NEXTBRAIN LLC', title: 'Frontend Developer',
      employmentType: null, location: null, startDate: '2021-01', endDate: '2022-01',
      summary: 'Frontend application development focused on reusable component architecture, predictable shared state, and reliable API integration.',
      achievements: [],
      responsibilities: [
        { title: 'Frontend performance', points: ['Optimized React Query and Apollo Client request patterns and state updates to reduce repeated fetching and unnecessary component rendering.'] },
        { title: 'Component architecture', points: ['Built reusable React, Next.js, and TypeScript components with Tailwind CSS and Material UI, focusing on consistency and maintainable architecture.'] },
        { title: 'State management', points: ['Reorganized Redux and Context API shared state to address inconsistent information across application screens.'] },
        { title: 'API integration', points: ['Implemented search, filters, pagination, and forms using Axios, React Query, and Apollo Client.', 'Collaborated with backend developers to diagnose REST / GraphQL response issues and asynchronous rendering problems.'] },
      ],
      technologies: ['react','nextjs','typescript','javascript','tailwind','mui','redux','context','axios','reactquery','apollo','graphql'],
    },
  ] as ExperienceEntry[],
};

// Professional identity and location confirmed in the Phase 8 brief.
export const identity = {
  fullName: 'Ulugbek Toshtemirov',
  displayName: 'Chris',
  handle: '@ulugbek-lab',
  role: 'Full-Stack Developer & Applied AI Engineer',
  location: 'Seoul, South Korea',
  timezone: 'Asia/Seoul',
  timezoneLabel: 'KST · UTC+9',
  availability: null as string | null,
};


export const profileStatistics = [
  { id: 'experience', value: 3, suffix: '+', label: 'Years of Experience' },
  { id: 'shipped', value: 12, suffix: '+', label: 'Live Projects Shipped' },
  { id: 'tools', value: 30, suffix: '+', label: 'Tools & Technologies' },
  { id: 'ai', value: 4, suffix: '', label: 'AI Projects' },
] as const;

// Configure only real, available PDFs. No placeholder paths are served.
export const portfolios: { english: string | null; korean: string | null } = { english: null, korean: null };
export function documentUrls(locale: 'en' | 'ko') {
  return { resume: locale === 'ko' ? resumes.korean : resumes.english ?? links.resume,
    portfolio: locale === 'ko' ? portfolios.korean : portfolios.english };
}
// Optional verified deployment URL; leave unset for local previews.
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || null;
