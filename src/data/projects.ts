export interface Project {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  problem: string;
  solution: string;
  details: string[];
  technologies: string[];
  type: string;
  focus: string;
  summary?: string;
  image: { src: string; alt: string };
  githubUrl: string;
  backendUrl?: string;
  liveUrl: string | null;
  featured: boolean;
  status: "in-progress" | "completed" | "archived" | null;
}

// Verified against repository READMEs/source and public deployment pages.
// Image provenance and deployment verification limits: public/projects/README.md.
export const projects: Project[] = [
  {
    problem:
      "Potential PPE issues need to become clear, reviewable incidents rather than disconnected model detections.",
    solution:
      "Connect computer vision and temporary worker tracking to a persistent incident API and a dashboard built for human review.",
    details: [
      "YOLO PPE detection with ByteTrack worker tracking",
      "FastAPI and PostgreSQL incident persistence",
      "Filterable incident history and review status updates",
    ],
    id: "safetruckai",
    slug: "safetruckai",
    title: "SafeTruckAI",
    category: "AI / Computer Vision / Workplace Safety",
    description:
      "A workplace safety system that connects PPE detection and temporary worker tracking to a human review workflow. Potential missing helmets and safety vests become incident records that can be filtered, inspected, and reviewed in a React dashboard.",
    type: "Full-stack AI system",
    focus: "Detection → review",
    summary: "From model output to a reviewable safety workflow.",
    technologies: [
      "YOLO",
      "ByteTrack",
      "FastAPI",
      "PostgreSQL",
      "React",
      "TypeScript",
    ],
    image: {
      src: "/projects/safetruck-ai.webp",
      alt: "SafeTruckAI application dashboard showing workplace PPE incident activity and review history.",
    },
    githubUrl: "https://github.com/ulugbek-lab/safeTruckAi",
    liveUrl: "https://safe-truck-ai.vercel.app",
    featured: true,
    status: null,
  },
  {
    problem:
      "Travel discovery requires comparing destinations, departure dates, and package options in one place.",
    solution:
      "A Next.js product interface connects searchable travel packages, agent profiles, and community stories through GraphQL.",
    details: [
      "Destination, date, and price filters",
      "Apollo Client with a NestJS and MongoDB backend",
    ],
    id: "tripora",
    slug: "tripora",
    title: "Tripora",
    category: "Full-Stack Web Application",
    description:
      "A travel platform that brings package discovery, destination filters, and trip comparison into one product experience. A Next.js interface connects to a NestJS and GraphQL backend, with agent profiles and community stories supporting exploration.",
    type: "Travel platform",
    focus: "Discovery & planning",
    technologies: [
      "Next.js",
      "TypeScript",
      "Apollo Client",
      "NestJS",
      "GraphQL",
      "MongoDB",
    ],
    image: {
      src: "/projects/tripora.webp",
      alt: "Tripora homepage with a tropical destination and travel package search controls.",
    },
    githubUrl: "https://github.com/ulugbek-lab/tripora-next",
    backendUrl: "https://github.com/ulugbek-lab/tripora",
    liveUrl: "https://tripora-next.vercel.app",
    featured: true,
    status: null,
  },
  {
    problem:
      "Document questions need relevant context and source passages that a reader can inspect.",
    solution:
      "Chunk and embed uploaded documents, retrieve related passages from Qdrant, and feed that context to a TinyLlama LoRA model.",
    details: [
      "MiniLM document embeddings and vector search",
      "Source excerpts and a RAG / model-only toggle",
    ],
    id: "claritylm",
    slug: "claritylm",
    title: "ClarityLM",
    category: "AI / LLM / RAG",
    description:
      "A practical document assistant built around an inspectable retrieval-to-generation pipeline. Uploaded documents are embedded with MiniLM and searched in Qdrant, while a TinyLlama LoRA model generates responses with source excerpts and an optional RAG toggle.",
    type: "RAG application",
    focus: "Documents → answers",
    technologies: [
      "React",
      "TypeScript",
      "FastAPI",
      "Qdrant",
      "MiniLM",
      "TinyLlama / LoRA",
    ],
    image: {
      src: "/projects/claritylm.webp",
      alt: "ClarityLM document intelligence interface with a knowledge base sidebar and RAG chat composer.",
    },
    githubUrl: "https://github.com/ulugbek-lab/ClarityLM-RAG",
    liveUrl: "https://clarity-lm-rag.vercel.app",
    featured: true,
    status: null,
  },
  {
    problem:
      "A coffee storefront needs a coherent path from discovering drinks to managing a cart and orders.",
    solution:
      "A React and Redux Toolkit storefront connects product browsing and member order workflows to an Express API.",
    details: [
      "Product browsing, cart, and member order management",
      "Express services with MongoDB persistence",
    ],
    id: "espresso-yourself",
    slug: "espresso-yourself",
    title: "Espresso Yourself",
    category: "Full-Stack Web Application",
    description:
      "A polished coffee-commerce experience connecting product discovery to cart and member order workflows. A React and Redux Toolkit interface is supported by an Express API and MongoDB persistence, with careful attention to the customer-facing experience.",
    type: "Commerce application",
    focus: "Browse → cart → orders",
    technologies: [
      "React",
      "TypeScript",
      "Redux Toolkit",
      "Express",
      "MongoDB",
    ],
    image: {
      src: "/projects/espresso.webp",
      alt: "Espresso Yourself coffee storefront with a latte hero image and menu navigation.",
    },
    githubUrl: "https://github.com/ulugbek-lab/espresso-yourself-frontend",
    backendUrl: "https://github.com/ulugbek-lab/espresso-yourself",
    liveUrl: "https://espresso-yourself-frontend.vercel.app",
    featured: true,
    status: null,
  },
  {
    problem:
      "An image classification model needs a usable input, result, and history workflow around its predictions.",
    solution:
      "Serve MobileNetV2 inference through FastAPI and surface six waste material categories in a React application.",
    details: [
      "Image uploads and camera capture",
      "Browser-local history and history-derived analytics",
    ],
    id: "visualsort-ai",
    slug: "visualsort-ai",
    title: "VisualSort AI",
    category: "AI / Computer Vision",
    description:
      "A waste classification application that turns image input into a clear material prediction across six categories. MobileNetV2 inference runs through FastAPI, with a React workflow for uploads, camera capture, and browser-local prediction history.",
    type: "Computer vision app",
    focus: "Image → classification",
    technologies: ["MobileNetV2", "PyTorch", "FastAPI", "React", "TypeScript"],
    image: {
      src: "/projects/visualsort.webp",
      alt: "VisualSort AI waste classification workspace with example material images and an upload panel.",
    },
    githubUrl: "https://github.com/ulugbek-lab/VisualSortAi-Application",
    liveUrl: "https://visual-sort-ai-application.vercel.app",
    featured: true,
    status: null,
  },
];
