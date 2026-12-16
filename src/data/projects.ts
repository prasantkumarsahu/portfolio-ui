export type ProjectPreview = "document" | "assembly" | "people" | "reporting" | "compiler" | "rag" | "mcp";

export type Project = {
    slug: string;
    category: string;
    title: string;
    summary: string;
    tags: string[];
    /** Filter groups this project belongs to (see projectFilters) */
    filters: string[];
    /** One-line outcome or defining trait */
    highlight: string;
    /** Where the work happened, shown after the highlight */
    context: string;
    /** Public link; client work without one shows no link row */
    href?: string;
    /** Defaults to "View project" */
    linkLabel?: string;
    /** Source code, linked under the main link when `href` is a project website */
    repo?: string;
    preview: ProjectPreview;
    /** Employer, matching a role in experience.ts, for client work done in that role */
    company?: string;
    /** Spans the full grid width with a side-by-side layout */
    featured?: boolean;
};

export const projectFilters = ["Java", "React.js", "AI", "Python", "Rust"] as const;

export const projects: Project[] = [
    {
        slug: "dpv",
        category: "Document intelligence · Automotive",
        title: "Document Processing Verification (DPV)",
        summary:
            "Automotive document processing and verification, with RAG pipelines and Generative AI for intelligent retrieval, analysis and automation.",
        tags: ["Java 21 / 25", "Spring Boot", "Next.js", "Python", "LangChain", "Ollama", "RAG", "MCP"],
        filters: ["Java", "React.js", "AI"],
        highlight: "GenAI retrieval over engineering documents",
        context: "IBM · Mercedes-Benz (MBRDI)",
        preview: "document",
        company: "IBM",
    },
    {
        slug: "deltadmu",
        category: "Interactive engineering · Automotive",
        title: "3D Assembly Viewer · DeltaDMU",
        summary:
            "Explore automotive assemblies in the browser, with historical records, DeltaDMU comparison and automated Delta calculations.",
        tags: ["Java", "Spring Boot", "React.js", "Microservices"],
        filters: ["Java", "React.js"],
        highlight: "Automated Delta calculations",
        context: "IBM · Mercedes-Benz (MBRDI)",
        preview: "assembly",
        company: "IBM",
    },
    {
        slug: "glow-networks",
        category: "HR platform · Enterprise",
        title: "Glow Networks HR platform",
        summary:
            "Microservices and web apps for enterprise-scale HR workflows, serving large US-based clients including Ciena.",
        tags: ["Java 17", "Spring Boot", "Spring Security", "Kafka", "React.js"],
        filters: ["Java", "React.js"],
        highlight: "Event-driven microservices with Kafka",
        context: "Altruist Technologies",
        preview: "people",
        company: "Altruist Technologies",
    },
    {
        slug: "nadi",
        category: "Financial workflows · Private equity",
        title: "Nadi fund reporting tool",
        summary:
            "Fund reporting and management for private equity, with REST APIs for the frontend and third-party integrations.",
        tags: ["Java 17", "Spring Boot", "React.js", "Redux Toolkit", "PostgreSQL"],
        filters: ["Java", "React.js"],
        highlight: "Reporting APIs and third-party integrations",
        context: "Envotions · Daappa",
        preview: "reporting",
        company: "Envotions Technology Services",
    },
    {
        slug: "docmind",
        category: "Personal project · Generative AI",
        title: "DocMind",
        summary:
            "Chat with your documents: a RAG app that streams answers token by token and cites the exact passages they came from, running fully local.",
        tags: ["Java 21", "Spring Boot 4", "Spring AI", "pgvector", "Ollama", "React 19"],
        filters: ["Java", "React.js", "AI"],
        highlight: "Grounded answers with numbered citations",
        context: "RAG · semantic search over HNSW",
        href: "https://github.com/prasantkumarsahu/docmind",
        linkLabel: "View on GitHub",
        preview: "rag",
    },
    {
        slug: "pg-insight-mcp",
        category: "Personal project · AI tooling",
        title: "pg-insight-mcp",
        summary:
            "A read-only PostgreSQL server for the Model Context Protocol, so AI clients can explore schemas, run safe queries and read execution plans.",
        tags: ["Python", "MCP SDK", "psycopg 3", "PostgreSQL", "pytest", "Docker"],
        filters: ["AI", "Python"],
        highlight: "Guarded SQL in READ ONLY transactions",
        context: "Claude Desktop, VS Code, Cursor",
        href: "https://github.com/prasantkumarsahu/pg-insight-mcp",
        linkLabel: "View on GitHub",
        preview: "mcp",
    },
    {
        slug: "kalinga-lang",
        category: "Personal project · Language design",
        title: "Kalinga programming language",
        summary:
            "A small “Rust++”: simple syntax with classes, inheritance and interfaces, compiled to native code through Rust, or to JavaScript for web pages. Its website, docs and search are built with Kalinga itself.",
        tags: ["Rust", "Compilers", "JavaScript", "LSP", "Package manager"],
        filters: ["Rust"],
        highlight: "Native speed, no null, no unsafe",
        context: "compiles .kl → Rust or JavaScript",
        href: "https://kalinga-lang.prasantkumarsahu.com",
        linkLabel: "Visit the website",
        repo: "https://github.com/prasantkumarsahu/kalinga-lang",
        preview: "compiler",
        featured: true,
    },
];

/** Shown on the home page: the featured project first, then a selection */
const homeSlugs = ["kalinga-lang", "dpv", "docmind"];
export const homeProjects = homeSlugs.map((slug) => projects.find((project) => project.slug === slug)!);
