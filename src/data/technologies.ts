export type TechnologyCategory = 'Frontend' | 'Backend' | 'AI / ML' | 'Databases' | 'DevOps / Security';
export interface Technology {
  id: string;
  name: string;
  category: TechnologyCategory;
  icon: string | null;
  projects: string[];
}

// Supported by the existing repository audit and project manifests/implementation.
// Model/workflow concepts without a brand logo deliberately use typography.
export const technologies: Technology[] = [
  { id: 'react', name: 'React', category: 'Frontend', icon: 'react', projects: ['safetruckai','claritylm','espresso-yourself','visualsort-ai'] },
  { id: 'nextjs', name: 'Next.js', category: 'Frontend', icon: 'nextjs', projects: ['tripora'] },
  { id: 'typescript', name: 'TypeScript', category: 'Frontend', icon: 'typescript', projects: ['safetruckai','tripora','claritylm','espresso-yourself','visualsort-ai'] },
  { id: 'javascript', name: 'JavaScript', category: 'Frontend', icon: 'javascript', projects: ['tripora','espresso-yourself'] },
  { id: 'tailwind', name: 'Tailwind CSS', category: 'Frontend', icon: 'tailwind', projects: ['safetruckai','visualsort-ai'] },
  { id: 'redux', name: 'Redux Toolkit', category: 'Frontend', icon: 'redux', projects: ['espresso-yourself'] },
  { id: 'apollo', name: 'Apollo Client', category: 'Frontend', icon: 'apollo', projects: ['tripora'] },
  { id: 'nodejs', name: 'Node.js', category: 'Backend', icon: 'nodejs', projects: ['tripora','espresso-yourself'] },
  { id: 'nestjs', name: 'NestJS', category: 'Backend', icon: 'nestjs', projects: ['tripora'] },
  { id: 'express', name: 'Express', category: 'Backend', icon: 'express', projects: ['espresso-yourself'] },
  { id: 'fastapi', name: 'FastAPI', category: 'Backend', icon: 'fastapi', projects: ['safetruckai','claritylm','visualsort-ai'] },
  { id: 'graphql', name: 'GraphQL', category: 'Backend', icon: 'graphql', projects: ['tripora'] },
  { id: 'python', name: 'Python', category: 'AI / ML', icon: 'python', projects: ['safetruckai','claritylm','visualsort-ai'] },
  { id: 'pytorch', name: 'PyTorch', category: 'AI / ML', icon: 'pytorch', projects: ['safetruckai','visualsort-ai'] },
  { id: 'opencv', name: 'OpenCV', category: 'AI / ML', icon: 'opencv', projects: ['safetruckai'] },
  { id: 'huggingface', name: 'Hugging Face', category: 'AI / ML', icon: 'huggingface', projects: ['claritylm'] },
  { id: 'yolo', name: 'YOLO', category: 'AI / ML', icon: null, projects: ['safetruckai'] },
  { id: 'rag', name: 'RAG / embeddings', category: 'AI / ML', icon: null, projects: ['claritylm'] },
  { id: 'postgresql', name: 'PostgreSQL', category: 'Databases', icon: 'postgresql', projects: ['safetruckai'] },
  { id: 'mongodb', name: 'MongoDB', category: 'Databases', icon: 'mongodb', projects: ['tripora','espresso-yourself'] },
  { id: 'qdrant', name: 'Qdrant', category: 'Databases', icon: 'qdrant', projects: ['claritylm'] },
  { id: 'docker', name: 'Docker', category: 'DevOps / Security', icon: 'docker', projects: ['safetruckai'] },
  { id: 'git', name: 'Git', category: 'DevOps / Security', icon: 'git', projects: ['safetruckai','tripora','claritylm','espresso-yourself','visualsort-ai'] },
  { id: 'github', name: 'GitHub', category: 'DevOps / Security', icon: 'github', projects: ['safetruckai','tripora','claritylm','espresso-yourself','visualsort-ai'] },
  { id: 'vite', name: 'Vite', category: 'DevOps / Security', icon: 'vite', projects: ['safetruckai','claritylm','visualsort-ai'] },
  { id: 'vercel', name: 'Vercel', category: 'DevOps / Security', icon: 'vercel', projects: ['safetruckai','tripora','claritylm','espresso-yourself','visualsort-ai'] },
  // Additional tools supported by the supplied Phase 7 work history and the
  // audited ClarityLM requirements. Concepts remain typography-only badges.
  { id: 'html5', name: 'HTML5', category: 'Frontend', icon: 'html5', projects: ['tripora','espresso-yourself'] },
  { id: 'css', name: 'CSS3', category: 'Frontend', icon: 'css', projects: ['tripora','espresso-yourself'] },
  { id: 'mui', name: 'Material UI', category: 'Frontend', icon: 'mui', projects: ['tripora','espresso-yourself'] },
  { id: 'redis', name: 'Redis', category: 'Databases', icon: 'redis', projects: [] },
  { id: 'cloudinary', name: 'Cloudinary', category: 'Backend', icon: 'cloudinary', projects: ['espresso-yourself'] },
  { id: 'jwt', name: 'JWT', category: 'DevOps / Security', icon: null, projects: ['espresso-yourself'] },
  { id: 'axios', name: 'Axios', category: 'Frontend', icon: 'axios', projects: ['espresso-yourself','tripora'] },
  { id: 'reactquery', name: 'React Query', category: 'Frontend', icon: 'reactquery', projects: [] },
  { id: 'context', name: 'Context API', category: 'Frontend', icon: null, projects: [] },
  { id: 'transformers', name: 'Transformers', category: 'AI / ML', icon: null, projects: ['claritylm'] },
  { id: 'sentence-transformers', name: 'Sentence Transformers', category: 'AI / ML', icon: null, projects: ['claritylm'] },
  { id: 'lora', name: 'LoRA / PEFT', category: 'AI / ML', icon: null, projects: ['claritylm'] },
  { id: 'llm', name: 'LLM integration', category: 'AI / ML', icon: null, projects: ['claritylm'] },
  { id: 'tinyllama', name: 'TinyLlama / LoRA', category: 'AI / ML', icon: null, projects: ['claritylm'] },
  { id: 'mobilenet', name: 'MobileNetV2', category: 'AI / ML', icon: null, projects: ['visualsort-ai'] },
  { id: 'bytetrack', name: 'ByteTrack', category: 'AI / ML', icon: null, projects: ['safetruckai'] },
];

export function technologyById(id: string) {
  return technologies.find(technology => technology.id === id);
}

export function technologyForName(name: string) {
  return technologies.find(technology => technology.name.toLowerCase() === name.toLowerCase());
}
