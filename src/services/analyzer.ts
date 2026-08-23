import type {
  AnalysisResult,
  FileDescription,
  FolderDescription,
  KeyStatement,
  RepoMeta,
  TechItem,
  TreeNode,
} from "@/types";

// ---------- Tech stack detection ----------

interface Detector {
  name: string;
  category: TechItem["category"];
  detectedFrom: string;
  test: (files: Record<string, string>, meta: RepoMeta) => boolean;
}

function hasDep(pkgJson: string | undefined, names: string[]): boolean {
  if (!pkgJson) return false;
  try {
    const pkg = JSON.parse(pkgJson);
    const all = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}), ...(pkg.peerDependencies ?? {}) };
    return names.some((n) => n in all);
  } catch {
    return false;
  }
}

function hasPyDep(files: Record<string, string>, name: string): boolean {
  for (const key of ["requirements.txt", "Pipfile", "pyproject.toml"]) {
    const content = files[key];
    if (!content) continue;
    const re = new RegExp(`(^|\\n)\\s*${name}([<>=!~\\[]|$)`, "i");
    if (re.test(content)) return true;
  }
  return false;
}

const DETECTORS: Detector[] = [
  // Frontend
  { name: "React", category: "frontend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["react"]) },
  { name: "Next.js", category: "frontend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["next"]) },
  { name: "Vue", category: "frontend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["vue"]) },
  { name: "Nuxt", category: "frontend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["nuxt", "nuxt3"]) },
  { name: "Angular", category: "frontend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["@angular/core"]) },
  { name: "Svelte", category: "frontend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["svelte", "@sveltejs/kit"]) },
  { name: "SolidJS", category: "frontend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["solid-js"]) },
  { name: "Astro", category: "frontend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["astro"]) },
  { name: "Remix", category: "frontend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["@remix-run/node", "@remix-run/react"]) },
  { name: "Vite", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["vite"]) },
  { name: "Webpack", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["webpack"]) },
  { name: "Tailwind CSS", category: "styling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["tailwindcss"]) || !!f["tailwind.config.js"] || !!f["tailwind.config.ts"] },
  { name: "Sass/SCSS", category: "styling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["sass", "node-sass"]) },
  { name: "styled-components", category: "styling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["styled-components"]) },
  { name: "Emotion", category: "styling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["@emotion/react", "@emotion/styled"]) },

  // Backend
  { name: "Express", category: "backend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["express"]) },
  { name: "NestJS", category: "backend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["@nestjs/core"]) },
  { name: "Fastify", category: "backend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["fastify"]) },
  { name: "Koa", category: "backend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["koa"]) },
  { name: "Hapi", category: "backend", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["@hapi/hapi"]) },
  { name: "Django", category: "backend", detectedFrom: "requirements.txt", test: (f) => hasPyDep(f, "django") || hasPyDep(f, "Django") },
  { name: "Flask", category: "backend", detectedFrom: "requirements.txt", test: (f) => hasPyDep(f, "flask") || hasPyDep(f, "Flask") },
  { name: "FastAPI", category: "backend", detectedFrom: "requirements.txt", test: (f) => hasPyDep(f, "fastapi") },
  { name: "Spring Boot", category: "backend", detectedFrom: "pom.xml", test: (f) => /spring-boot/i.test(f["pom.xml"] ?? "") || /spring-boot/i.test(f["build.gradle"] ?? "") },
  { name: "Ruby on Rails", category: "backend", detectedFrom: "Gemfile", test: (f) => /gem ['"]rails['"]/.test(f["Gemfile"] ?? "") },
  { name: "Laravel", category: "backend", detectedFrom: "composer.json", test: (f) => /laravel\/framework/.test(f["composer.json"] ?? "") },
  { name: "Gin (Go)", category: "backend", detectedFrom: "go.mod", test: (f) => /github\.com\/gin-gonic\/gin/.test(f["go.mod"] ?? "") },

  // Databases
  { name: "PostgreSQL", category: "database", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["pg", "postgres"]) || hasPyDep(f, "psycopg2") || /postgresql/i.test(f["pom.xml"] ?? "") },
  { name: "MongoDB", category: "database", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["mongodb", "mongoose"]) || hasPyDep(f, "pymongo") },
  { name: "MySQL", category: "database", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["mysql", "mysql2"]) || hasPyDep(f, "mysqlclient") || /mysql/i.test(f["pom.xml"] ?? "") },
  { name: "SQLite", category: "database", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["sqlite3", "better-sqlite3"]) || hasPyDep(f, "sqlite3") },
  { name: "Redis", category: "database", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["redis", "ioredis"]) || hasPyDep(f, "redis") },
  { name: "Prisma", category: "database", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["@prisma/client", "prisma"]) },
  { name: "TypeORM", category: "database", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["typeorm"]) },
  { name: "Drizzle ORM", category: "database", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["drizzle-orm"]) },
  { name: "Elasticsearch", category: "database", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["@elastic/elasticsearch", "elasticsearch"]) || hasPyDep(f, "elasticsearch") },

  // Infrastructure
  { name: "Docker", category: "infrastructure", detectedFrom: "Dockerfile", test: (f) => !!f["Dockerfile"] || !!f["docker-compose.yml"] || !!f["docker-compose.yaml"] },
  { name: "Kubernetes", category: "infrastructure", detectedFrom: "docker-compose.yml", test: (f) => /kubernetes|k8s/i.test(f["docker-compose.yml"] ?? "") },
  { name: "Firebase", category: "infrastructure", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["firebase", "firebase-admin", "@firebase/app"]) },
  { name: "AWS SDK", category: "infrastructure", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["aws-sdk", "@aws-sdk/client-s3"]) || hasPyDep(f, "boto3") },
  { name: "Vercel", category: "infrastructure", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["vercel"]) || /vercel/i.test(f["next.config.js"] ?? "") },
  { name: "Netlify", category: "infrastructure", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["netlify-cli"]) },
  { name: "Nginx", category: "infrastructure", detectedFrom: "Dockerfile", test: (f) => /nginx/i.test(f["Dockerfile"] ?? "") },

  // Languages
  { name: "TypeScript", category: "language", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["typescript"]) || !!f["tsconfig.json"] },
  { name: "JavaScript", category: "language", detectedFrom: "package.json", test: (f, m) => m.language === "JavaScript" || (!!f["package.json"] && !hasDep(f["package.json"], ["typescript"])) },
  { name: "Python", category: "language", detectedFrom: "requirements.txt", test: (f, m) => m.language === "Python" || !!f["requirements.txt"] || !!f["pyproject.toml"] || !!f["setup.py"] || !!f["Pipfile"] },
  { name: "Java", category: "language", detectedFrom: "pom.xml", test: (f, m) => m.language === "Java" || !!f["pom.xml"] || !!f["build.gradle"] },
  { name: "Go", category: "language", detectedFrom: "go.mod", test: (f, m) => m.language === "Go" || !!f["go.mod"] },
  { name: "Rust", category: "language", detectedFrom: "Cargo.toml", test: (f, m) => m.language === "Rust" || !!f["Cargo.toml"] },
  { name: "Ruby", category: "language", detectedFrom: "Gemfile", test: (f, m) => m.language === "Ruby" || !!f["Gemfile"] },
  { name: "PHP", category: "language", detectedFrom: "composer.json", test: (f, m) => m.language === "PHP" || !!f["composer.json"] },
  { name: "C++", category: "language", detectedFrom: "metadata", test: (_f, m) => m.language === "C++" || m.language === "C" },
  { name: "Swift", category: "language", detectedFrom: "metadata", test: (_f, m) => m.language === "Swift" },
  { name: "Kotlin", category: "language", detectedFrom: "metadata", test: (_f, m) => m.language === "Kotlin" },

  // Testing
  { name: "Jest", category: "testing", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["jest"]) },
  { name: "Vitest", category: "testing", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["vitest"]) },
  { name: "Playwright", category: "testing", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["@playwright/test", "playwright"]) },
  { name: "Cypress", category: "testing", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["cypress"]) },
  { name: "Testing Library", category: "testing", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["@testing-library/react", "@testing-library/dom"]) },
  { name: "Pytest", category: "testing", detectedFrom: "requirements.txt", test: (f) => hasPyDep(f, "pytest") },

  // Tooling / state
  { name: "Zustand", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["zustand"]) },
  { name: "Redux", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["@reduxjs/toolkit", "redux"]) },
  { name: "TanStack Query", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["@tanstack/react-query", "react-query"]) },
  { name: "Axios", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["axios"]) },
  { name: "tRPC", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["@trpc/server", "@trpc/client"]) },
  { name: "GraphQL", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["graphql", "@apollo/client", "apollo-server-express"]) },
  { name: "Storybook", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["@storybook/react", "storybook"]) },
  { name: "ESLint", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["eslint"]) },
  { name: "Prettier", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["prettier"]) },
  { name: "Framer Motion", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["framer-motion"]) },
  { name: "Three.js", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["three"]) },
  { name: "D3", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["d3"]) },
  { name: "Socket.io", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["socket.io", "socket.io-client"]) },
  { name: "Stripe", category: "tooling", detectedFrom: "package.json", test: (f) => hasDep(f["package.json"], ["stripe", "@stripe/stripe-js"]) },
];

export function detectTechnologies(files: Record<string, string>, meta: RepoMeta): TechItem[] {
  const found = new Map<string, TechItem>();
  for (const d of DETECTORS) {
    try {
      if (d.test(files, meta) && !found.has(d.name)) {
        found.set(d.name, { name: d.name, category: d.category, detectedFrom: d.detectedFrom });
      }
    } catch {
      /* ignore */
    }
  }
  return Array.from(found.values());
}

// ---------- Folder descriptions ----------

const FOLDER_HINTS: Array<[string, string]> = [
  ["src", "Main application source code."],
  ["src/components", "Reusable UI components."],
  ["src/pages", "Page-level route components."],
  ["src/views", "Page-level view components."],
  ["src/layouts", "Layout wrapper components."],
  ["src/hooks", "Custom React hooks."],
  ["src/services", "External API & service integrations."],
  ["src/api", "API client and endpoint definitions."],
  ["src/utils", "Helper functions and utilities."],
  ["src/lib", "Shared library code and helpers."],
  ["src/store", "State management stores."],
  ["src/state", "State management modules."],
  ["src/context", "React context providers."],
  ["src/styles", "Global styles and theme files."],
  ["src/assets", "Static assets like images and fonts."],
  ["src/types", "TypeScript type definitions."],
  ["src/constants", "Application-wide constants."],
  ["src/config", "Configuration files."],
  ["src/middleware", "Express/middleware handlers."],
  ["src/routes", "Route definitions."],
  ["src/controllers", "Request handlers / controllers."],
  ["src/models", "Data models and schemas."],
  ["src/schemas", "Validation schemas."],
  ["src/tests", "Test files."],
  ["src/__tests__", "Test files."],
  ["src/server", "Server-side code."],
  ["src/client", "Client-side code."],
  ["src/app", "App bootstrap and providers."],
  ["src/features", "Feature-based modules."],
  ["src/modules", "Feature modules."],
  ["src/screens", "Screen-level components (mobile)."],
  ["src/navigation", "Navigation configuration."],
  ["src/reducers", "Redux reducers."],
  ["src/actions", "Redux action creators."],
  ["src/selectors", "State selectors."],
  ["src/graphql", "GraphQL queries, mutations, and schemas."],
  ["src/functions", "Serverless functions."],
  ["src/workers", "Web workers and background tasks."],
  ["src/locales", "Internationalization files."],
  ["src/i18n", "Internationalization configuration."],
  ["app", "Application source code."],
  ["apps", "Multiple applications (monorepo)."],
  ["packages", "Shared packages (monorepo)."],
  ["libs", "Shared libraries."],
  ["lib", "Library code."],
  ["components", "Reusable UI components."],
  ["pages", "Page-level route components."],
  ["views", "Page-level view components."],
  ["layouts", "Layout wrappers."],
  ["hooks", "Custom hooks."],
  ["utils", "Helper functions and utilities."],
  ["services", "External service integrations."],
  ["api", "API client and endpoints."],
  ["server", "Server-side code."],
  ["client", "Client-side code."],
  ["public", "Static public assets served as-is."],
  ["static", "Static assets."],
  ["assets", "Bundled assets."],
  ["config", "Configuration files."],
  ["test", "Test files."],
  ["tests", "Test files."],
  ["__tests__", "Test files."],
  ["docs", "Documentation."],
  ["documentation", "Documentation."],
  ["scripts", "Build and utility scripts."],
  ["tools", "Tooling scripts."],
  ["examples", "Example usage."],
  ["samples", "Sample code."],
  [".github", "GitHub workflows and config."],
  [".vscode", "Editor configuration."],
  ["vendor", "Vendored dependencies."],
  ["migrations", "Database migrations."],
  ["db", "Database scripts."],
  ["database", "Database scripts."],
  ["prisma", "Prisma schema and migrations."],
  ["types", "TypeScript type definitions."],
  ["constants", "Application constants."],
  ["middleware", "HTTP middleware."],
  ["routes", "Route definitions."],
  ["controllers", "Request handlers."],
  ["models", "Data models."],
  ["schemas", "Validation schemas."],
  ["styles", "Stylesheets."],
  ["locales", "i18n translations."],
  ["i18n", "Internationalization."],
  ["graphql", "GraphQL schema and resolvers."],
  ["functions", "Serverless functions."],
  ["workers", "Background workers."],
  ["android", "Android platform code."],
  ["ios", "iOS platform code."],
  ["web", "Web platform code."],
  ["desktop", "Desktop (Electron) code."],
  ["electron", "Electron main process code."],
  ["cmd", "Command-line entrypoints."],
  ["internal", "Internal packages (Go)."],
  ["pkg", "Public packages (Go)."],
  ["resources", "Resource files."],
  ["templates", "Template files."],
  ["filters", "Filter functions."],
  ["interceptors", "HTTP interceptors."],
  ["guards", "Route guards."],
  ["pipes", "Validation pipes."],
  ["decorators", "Custom decorators."],
  ["exceptions", "Exception filters."],
  ["adapters", "Adapter pattern implementations."],
  ["ports", "Port interfaces (hexagonal)."],
  ["domain", "Domain logic (DDD)."],
  ["application", "Application services (DDD)."],
  ["infrastructure", "Infrastructure layer (DDD)."],
  ["entities", "Domain entities."],
  ["valueobjects", "Value objects (DDD)."],
  ["aggregates", "Aggregate roots (DDD)."],
  ["repositories", "Repository implementations."],
  ["usecases", "Use case interactors."],
  ["use_cases", "Use case interactors."],
  ["dto", "Data transfer objects."],
  ["dtos", "Data transfer objects."],
];

const FOLDER_HINT_MAP = new Map(FOLDER_HINTS);

function describeFolder(path: string): string {
  if (FOLDER_HINT_MAP.has(path)) return FOLDER_HINT_MAP.get(path)!;
  const parts = path.split("/");
  const last = parts[parts.length - 1];
  for (let i = parts.length; i >= 1; i--) {
    const key = parts.slice(0, i).join("/");
    if (FOLDER_HINT_MAP.has(key)) return FOLDER_HINT_MAP.get(key)!;
  }
  if (/test|spec/i.test(last)) return "Test files.";
  if (/doc|readme/i.test(last)) return "Documentation.";
  if (/config|conf/i.test(last)) return "Configuration files.";
  if (/util|helper/i.test(last)) return "Helper functions and utilities.";
  if (/component|widget/i.test(last)) return "Reusable UI components.";
  if (/page|view|screen/i.test(last)) return "Page-level components.";
  if (/api|service/i.test(last)) return "Service / API layer.";
  if (/model|schema|entity/i.test(last)) return "Data models and schemas.";
  if (/hook/i.test(last)) return "Custom hooks.";
  if (/store|state|redux/i.test(last)) return "State management.";
  if (/style|css|scss/i.test(last)) return "Stylesheets.";
  if (/asset|static|public/i.test(last)) return "Static assets.";
  if (/migrat/i.test(last)) return "Database migrations.";
  if (/script/i.test(last)) return "Utility scripts.";
  if (/locale|i18n|lang/i.test(last)) return "Internationalization files.";
  return "Project source files.";
}

function describeFile(path: string): string {
  const name = path.split("/").pop() ?? path;
  const map: Record<string, string> = {
    "package.json": "Node.js dependencies and project metadata.",
    "package-lock.json": "Locked dependency versions.",
    "yarn.lock": "Locked dependency versions (Yarn).",
    "pnpm-lock.yaml": "Locked dependency versions (pnpm).",
    "requirements.txt": "Python dependencies.",
    "Pipfile": "Python dependencies (Pipenv).",
    "pyproject.toml": "Python project configuration and dependencies.",
    "pom.xml": "Maven project configuration (Java).",
    "build.gradle": "Gradle build configuration (Java/Kotlin).",
    "Dockerfile": "Container image definition.",
    "docker-compose.yml": "Multi-container Docker orchestration.",
    "tsconfig.json": "TypeScript compiler configuration.",
    "vite.config.ts": "Vite build configuration.",
    "vite.config.js": "Vite build configuration.",
    "next.config.js": "Next.js configuration.",
    "next.config.mjs": "Next.js configuration.",
    "angular.json": "Angular CLI configuration.",
    "tailwind.config.js": "Tailwind CSS configuration.",
    "tailwind.config.ts": "Tailwind CSS configuration.",
    "go.mod": "Go module definition.",
    "Cargo.toml": "Rust package manifest.",
    "composer.json": "PHP dependencies (Composer).",
    "Gemfile": "Ruby dependencies (Bundler).",
    "README.md": "Project documentation and overview.",
    "README.rst": "Project documentation and overview.",
    "LICENSE": "Software license.",
    "CONTRIBUTING.md": "Contribution guidelines.",
    ".env.example": "Environment variable template.",
    ".gitignore": "Files ignored by Git.",
    ".eslintrc.js": "ESLint configuration.",
    ".eslintrc.json": "ESLint configuration.",
    ".prettierrc": "Prettier configuration.",
    "webpack.config.js": "Webpack build configuration.",
    "babel.config.js": "Babel transpiler configuration.",
    ".babelrc": "Babel transpiler configuration.",
    "jest.config.js": "Jest test configuration.",
    "vitest.config.ts": "Vitest test configuration.",
    "playwright.config.ts": "Playwright test configuration.",
    "cypress.config.js": "Cypress test configuration.",
    "vercel.json": "Vercel deployment configuration.",
    "netlify.toml": "Netlify deployment configuration.",
    "index.html": "HTML entry point.",
    "index.ts": "TypeScript entry point.",
    "index.js": "JavaScript entry point.",
    "main.ts": "Application entry point.",
    "main.tsx": "React application entry point.",
    "main.py": "Python entry point.",
    "App.tsx": "Root React component.",
    "App.jsx": "Root React component.",
    "App.js": "Root React component.",
    "server.ts": "Server entry point.",
    "server.js": "Server entry point.",
  };
  return map[name] ?? "Project source file.";
}

// ---------- Summary / architecture generation ----------

function formatCount(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return String(n);
}

function pickFolderDescriptions(tree: TreeNode[]): FolderDescription[] {
  const folders: TreeNode[] = [];
  const walk = (nodes: TreeNode[], depth: number) => {
    for (const n of nodes) {
      if (n.type === "dir" && depth <= 2) {
        folders.push(n);
        if (n.children) walk(n.children, depth + 1);
      }
    }
  };
  walk(tree, 0);
  return folders.slice(0, 18).map((f) => ({ path: f.path, description: describeFolder(f.path) }));
}

function pickFileDescriptions(tree: TreeNode[]): FileDescription[] {
  const files: TreeNode[] = [];
  const walk = (nodes: TreeNode[]) => {
    for (const n of nodes) {
      if (n.type === "file") {
        if (/^(README|package\.json|requirements\.txt|Dockerfile|tsconfig|vite\.config|next\.config|angular\.json|tailwind\.config|pyproject|pom\.xml|build\.gradle|go\.mod|Cargo\.toml|composer\.json|Gemfile|setup\.py|Pipfile)/i.test(n.name)) {
          files.push(n);
        }
      }
      if (n.children) walk(n.children);
    }
  };
  walk(tree);
  return files.slice(0, 14).map((f) => ({ path: f.path, description: describeFile(f.path) }));
}

function extractReadmeLead(readme: string): string {
  // Grab the first meaningful prose paragraph(s) from the README, skipping badges, images, headers, and code fences.
  const lines = readme.split("\n");
  const lead: string[] = [];
  let inCode = false;
  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const t = line.trim();
    if (!t) continue;
    if (t.startsWith("#")) continue;
    if (t.startsWith("![")) continue;
    if (t.startsWith("[")) continue; // badge links
    if (t.startsWith("<")) continue;
    if (/^[-*]\s/.test(t) && lead.length === 0) continue; // skip leading bullets
    lead.push(t);
    if (lead.join(" ").length > 420) break;
  }
  return lead.join(" ").slice(0, 480);
}

function relativeAge(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "unknown";
  const days = Math.round((Date.now() - then) / 86_400_000);
  if (days < 30) return "less than a month ago";
  if (days < 365) return `${Math.round(days / 30)} months ago`;
  return `${(days / 365).toFixed(1).replace(/\.0$/, "")} years ago`;
}

function repoAge(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "an unknown period";
  const days = Math.round((Date.now() - then) / 86_400_000);
  if (days < 365) return `${Math.max(1, Math.round(days / 30))} months`;
  return `${(days / 365).toFixed(1).replace(/\.0$/, "")} years`;
}

function generateSummary(meta: RepoMeta, readme: string, techs: TechItem[]): string {
  const paragraphs: string[] = [];

  // 1. Identity & description
  const lead = extractReadmeLead(readme);
  const identity = meta.description
    ? meta.description
    : lead || `${meta.fullName} is a ${meta.language ?? "software"} project on GitHub.`;
  paragraphs.push(
    `**${meta.fullName}** is ${startsWithVowel(identity) ? "an" : "a"} ${meta.language ?? "software"} repository${meta.topics.length ? ` tagged with topics like ${meta.topics.slice(0, 4).join(", ")}` : ""}. ${identity}`
  );

  // 2. Tech stack
  const frontend = techs.filter((t) => t.category === "frontend").map((t) => t.name);
  const backend = techs.filter((t) => t.category === "backend").map((t) => t.name);
  const langs = techs.filter((t) => t.category === "language").map((t) => t.name);
  const dbs = techs.filter((t) => t.category === "database").map((t) => t.name);
  const infra = techs.filter((t) => t.category === "infrastructure").map((t) => t.name);
  const styling = techs.filter((t) => t.category === "styling").map((t) => t.name);
  const tooling = techs.filter((t) => t.category === "tooling").map((t) => t.name);

  const stackBits: string[] = [];
  if (langs.length) stackBits.push(`written in ${langs.slice(0, 3).join(", ")}`);
  if (frontend.length) stackBits.push(`frontend built with ${frontend.slice(0, 3).join(", ")}`);
  if (backend.length) stackBits.push(`backend running on ${backend.slice(0, 3).join(", ")}`);
  if (dbs.length) stackBits.push(`data stored via ${dbs.slice(0, 3).join(", ")}`);
  if (stackBits.length) {
    paragraphs.push(`The technology stack is composed of ${stackBits.join("; ")}${styling.length ? `, with ${styling.join(", ")} for styling` : ""}${tooling.length ? `, plus tooling such as ${tooling.slice(0, 4).join(", ")}` : ""}.`);
  } else {
    paragraphs.push(`No explicit dependencies were detected, so the project likely relies on the standard ${meta.language ?? "language"} toolchain.`);
  }

  // 3. Architecture style
  if (frontend.length && backend.length) {
    paragraphs.push(`It follows a **full-stack architecture**: a ${frontend[0]} client communicates with a ${backend[0]} server${dbs.length ? ` that persists data to ${dbs[0]}` : ""}.${infra.includes("Docker") ? " The whole system is packaged as Docker containers." : ""}`);
  } else if (frontend.length && !backend.length) {
    paragraphs.push(`It is a **client-side application** that runs in the browser${tooling.length ? `, leveraging ${tooling.slice(0, 2).join(" and ")} for data and state` : ""}.`);
  } else if (backend.length && !frontend.length) {
    paragraphs.push(`It is a **server-side application** built with ${backend[0]}${dbs.length ? `, backed by ${dbs.join(" and ")}` : ""}, exposing API endpoints to clients.`);
  }

  // 4. Popularity & activity
  const popularity: string[] = [];
  popularity.push(`${formatCount(meta.stars)} stars`);
  popularity.push(`${formatCount(meta.forks)} forks`);
  popularity.push(`${formatCount(meta.openIssues)} open issues`);
  const watchers = Math.max(0, meta.watchers - meta.stars);
  if (watchers > 0) popularity.push(`${formatCount(watchers)} watchers`);
  paragraphs.push(
    `The repository has accumulated ${popularity.join(", ")} on GitHub, indicating ${popularitySignal(meta.stars)}.`
  );

  // 5. Maturity & maintenance
  const updatedDays = (Date.now() - new Date(meta.updatedAt).getTime()) / 86_400_000;
  const maturityBits: string[] = [];
  maturityBits.push(`created ${repoAge(meta.createdAt)} ago`);
  maturityBits.push(`last updated ${relativeAge(meta.updatedAt)}`);
  if (meta.license) maturityBits.push(`distributed under the ${meta.license} license`);
  if (meta.homepage) maturityBits.push(`has a public homepage / docs site`);
  paragraphs.push(
    `The project was ${maturityBits.join(", ")}. ${updatedDays < 90 ? "Recent activity suggests it is actively maintained." : updatedDays < 365 ? "It has been quiet for a few months but is not abandoned." : "It has not been updated in over a year, so it may be unmaintained or feature-complete."}`
  );

  return paragraphs.join("\n\n");
}

function startsWithVowel(s: string): boolean {
  return /^[aeiouAEIOU]/.test(s.trim());
}

function popularitySignal(stars: number): string {
  if (stars >= 50000) return "exceptional community adoption — one of the most popular projects on GitHub";
  if (stars >= 10000) return "very strong community adoption and wide usage";
  if (stars >= 1000) return "solid community adoption";
  if (stars >= 100) return "moderate community interest";
  if (stars >= 10) return "a small but growing audience";
  return "a niche or early-stage audience";
}

function generateKeyStatements(meta: RepoMeta, techs: TechItem[]): KeyStatement[] {
  const out: KeyStatement[] = [];
  const techNames = techs.map((t) => t.name);
  const byCat = (c: TechItem["category"]) => techs.filter((t) => t.category === c).map((t) => t.name);

  // Primary language
  const langs = byCat("language");
  if (langs.length) {
    out.push({
      label: "Primary language",
      value: langs.slice(0, 2).join(", "),
      tone: "info",
    });
  } else if (meta.language) {
    out.push({ label: "Primary language", value: meta.language, tone: "info" });
  }

  // Framework
  const fe = byCat("frontend");
  const be = byCat("backend");
  if (fe.length && be.length) {
    out.push({ label: "Application type", value: "Full-stack web application", tone: "positive" });
  } else if (fe.length) {
    out.push({ label: "Application type", value: `${fe[0]} frontend app`, tone: "positive" });
  } else if (be.length) {
    out.push({ label: "Application type", value: `${be[0]} backend service`, tone: "positive" });
  } else if (techNames.includes("Docker")) {
    out.push({ label: "Application type", value: "Containerized application", tone: "positive" });
  }

  // Frontend
  if (fe.length) {
    out.push({ label: "Frontend", value: fe.slice(0, 3).join(", "), tone: "info" });
  }
  // Backend
  if (be.length) {
    out.push({ label: "Backend", value: be.slice(0, 3).join(", "), tone: "info" });
  }
  // Database
  const dbs = byCat("database");
  if (dbs.length) {
    out.push({ label: "Database", value: dbs.slice(0, 3).join(", "), tone: "info" });
  } else {
    out.push({ label: "Database", value: "No persistence layer detected", tone: "neutral" });
  }
  // Styling
  const styling = byCat("styling");
  if (styling.length) {
    out.push({ label: "Styling", value: styling.slice(0, 2).join(", "), tone: "info" });
  }
  // State management
  const stateTools = techs.filter((t) => /Zustand|Redux|TanStack Query/.test(t.name)).map((t) => t.name);
  if (stateTools.length) {
    out.push({ label: "State management", value: stateTools.join(", "), tone: "info" });
  }
  // Infrastructure
  const infra = byCat("infrastructure");
  if (infra.length) {
    out.push({ label: "Infrastructure", value: infra.slice(0, 3).join(", "), tone: "info" });
  }
  // Testing
  const tests = byCat("testing");
  if (tests.length) {
    out.push({ label: "Testing", value: tests.slice(0, 3).join(", "), tone: "positive" });
  } else {
    out.push({ label: "Testing", value: "No test framework detected", tone: "warning" });
  }
  // Popularity
  out.push({
    label: "Popularity",
    value: `${formatCount(meta.stars)} stars · ${formatCount(meta.forks)} forks`,
    tone: meta.stars >= 1000 ? "positive" : "neutral",
  });
  // Activity
  const updatedDays = Math.round((Date.now() - new Date(meta.updatedAt).getTime()) / 86_400_000);
  out.push({
    label: "Last activity",
    value: relativeAge(meta.updatedAt),
    tone: updatedDays < 90 ? "positive" : updatedDays < 365 ? "neutral" : "warning",
  });
  // License
  out.push({
    label: "License",
    value: meta.license ?? "Not specified",
    tone: meta.license ? "positive" : "warning",
  });
  // Open issues
  out.push({
    label: "Open issues",
    value: String(meta.openIssues),
    tone: meta.openIssues > 500 ? "warning" : "neutral",
  });
  // Repository age
  out.push({
    label: "Project age",
    value: repoAge(meta.createdAt),
    tone: "info",
  });

  return out;
}

function generatePurpose(meta: RepoMeta, readme: string, techs: TechItem[]): string {
  const lower = readme.toLowerCase();
  const techNames = techs.map((t) => t.name);
  if (/tutorial|example|demo|sample/i.test(readme.slice(0, 500))) {
    return `This repository serves as a tutorial or example project demonstrating ${techNames.slice(0, 2).join(" and ") || meta.language || "the technology"}.`;
  }
  if (/framework|library/i.test(lower.slice(0, 800))) {
    return `This is a ${meta.language ?? "software"} library/framework intended to be installed and imported by other projects.`;
  }
  if (techs.some((t) => t.category === "backend")) {
    return `This is a backend service that exposes APIs, handles business logic, and persists data to a database.`;
  }
  if (techs.some((t) => t.category === "frontend")) {
    return `This is a frontend web application that renders a user interface and runs in the browser.`;
  }
  if (techs.some((t) => t.name === "Docker")) {
    return `This is a containerized application designed to run consistently across development, staging, and production environments.`;
  }
  return `This project is a ${meta.language ?? "software"} codebase that provides functionality described in its README and source files.`;
}

function generateArchitecture(meta: RepoMeta, techs: TechItem[]): string {
  const frontend = techs.filter((t) => t.category === "frontend").map((t) => t.name);
  const backend = techs.filter((t) => t.category === "backend").map((t) => t.name);
  const dbs = techs.filter((t) => t.category === "database").map((t) => t.name);
  const infra = techs.filter((t) => t.category === "infrastructure").map((t) => t.name);
  const langs = techs.filter((t) => t.category === "language").map((t) => t.name);

  const lines: string[] = [];
  if (langs.length) lines.push(`**Languages:** ${langs.join(", ")}`);
  if (frontend.length) lines.push(`**Frontend:** ${frontend.join(", ")}`);
  if (backend.length) lines.push(`**Backend:** ${backend.join(", ")}`);
  if (dbs.length) lines.push(`**Data layer:** ${dbs.join(", ")}`);
  if (infra.length) lines.push(`**Infrastructure:** ${infra.join(", ")}`);

  const paragraphs: string[] = [];
  if (lines.length) paragraphs.push(lines.join("\n\n"));

  if (frontend.length && backend.length) {
    paragraphs.push(
      `The project follows a full-stack architecture: the frontend (built with ${frontend[0]}) communicates with a ${backend[0]} backend over HTTP/REST${dbs.length ? `, backed by ${dbs[0]}` : ""}.`
    );
  } else if (frontend.length && !backend.length) {
    paragraphs.push(
      `The project is a client-side application built with ${frontend[0]}. It runs in the browser and may call external APIs directly.`
    );
  } else if (backend.length && !frontend.length) {
    paragraphs.push(
      `The project is a server-side application built with ${backend[0]}. It exposes API endpoints and handles business logic${dbs.length ? `, persisting data to ${dbs.join(" and ")}` : ""}.`
    );
  } else if (meta.language) {
    paragraphs.push(`The project is primarily written in ${meta.language} and follows a modular structure.`);
  }

  if (infra.includes("Docker")) {
    paragraphs.push(`The application is containerized with Docker for reproducible deployments.`);
  }
  if (infra.includes("Kubernetes")) {
    paragraphs.push(`It is designed to be orchestrated on Kubernetes.`);
  }
  return paragraphs.join("\n\n");
}

export function analyzeRepo(
  meta: RepoMeta,
  tree: TreeNode[],
  readme: string,
  _files: Record<string, string>,
  techs: TechItem[]
): AnalysisResult {
  return {
    repo: meta,
    tree,
    technologies: techs,
    summary: generateSummary(meta, readme, techs),
    purpose: generatePurpose(meta, readme, techs),
    architecture: generateArchitecture(meta, techs),
    keyStatements: generateKeyStatements(meta, techs),
    folders: pickFolderDescriptions(tree),
    files: pickFileDescriptions(tree),
    analyzedAt: Date.now(),
  };
}

// ---------- Chat responder ----------

export function answerQuestion(question: string, analysis: AnalysisResult | null): string {
  if (!analysis) {
    return "Please analyze a repository first. Go to the dashboard and paste a GitHub URL.";
  }
  const q = question.toLowerCase();
  const { repo, technologies, folders } = analysis;
  const techNames = technologies.map((t) => t.name);

  if (/auth|login|sign ?in|oauth|jwt|token|session/.test(q)) {
    const authTechs = technologies.filter((t) => /firebase|nextauth|passport|jwt/i.test(t.name));
    if (authTechs.length) {
      return `This project uses **${authTechs.map((t) => t.name).join(", ")}** for authentication (detected from ${authTechs.map((t) => t.detectedFrom).join(", ")}). Look in the \`src/middleware\`, \`src/services\`, or \`src/utils\` folders for the auth flow — typically a login handler issues a token or session that subsequent requests attach.`;
    }
    return `Authentication patterns weren't explicitly detected, but most ${repo.language ?? "JS/TS"} apps implement auth via JWT or session cookies. Search \`src/\` for files containing "login", "session", or "token" — the route handler there is your entry point.`;
  }

  if (/database|db|sql|mongo|redis|postgres|mysql|prisma|orm|storage|persist/.test(q)) {
    const dbs = technologies.filter((t) => t.category === "database");
    if (dbs.length) {
      return `The data layer uses **${dbs.map((t) => t.name).join(", ")}** (detected from ${dbs.map((t) => t.detectedFrom).join(", ")}). ${dbs.some((d) => d.name === "Prisma") ? "Prisma schema lives in \`prisma/schema.prisma\`." : ""}${dbs.some((d) => d.name === "MongoDB") ? "Mongoose models are usually in \`src/models\`." : ""} The connection setup is typically in \`src/config\` or \`src/lib/db\`.`;
    }
    return `No database was explicitly detected. This may be a stateless service, a frontend-only app, or it uses a DB configured via environment variables (check \`.env.example\`).`;
  }

  if (/api|architecture|endpoint|route|controller|rest|graphql|backend|server/.test(q)) {
    const backends = technologies.filter((t) => t.category === "backend");
    if (backends.length) {
      return `The backend is built with **${backends.map((t) => t.name).join(", ")}**. ${backends.some((t) => t.name === "Express") ? "Express routes are typically registered in \`src/routes\` and handlers in \`src/controllers\`." : ""}${backends.some((t) => t.name === "NestJS") ? "NestJS uses modules — each feature is a module with a controller and service." : ""}${backends.some((t) => t.name === "FastAPI") ? "FastAPI routes are defined with decorators on functions, usually in \`app/main.py\` or \`src/api\`." : ""} Look at the README for endpoint documentation.`;
    }
    if (techNames.includes("GraphQL")) {
      return `The project exposes a GraphQL API. Schema and resolvers are typically in \`src/graphql\` — the entry point is often \`src/server.ts\` or \`src/index.ts\`.`;
    }
    return `This appears to be a frontend-focused project. Any API calls are likely outgoing fetch/axios requests to external services — check \`src/services\` or \`src/api\`.`;
  }

  if (/folder|directory|structure|file tree|what does .* do/.test(q)) {
    const match = folders.find((f) => q.includes(f.path.toLowerCase().replace("src/", "")));
    if (match) {
      return `**${match.path}** — ${match.description}`;
    }
    const list = folders.slice(0, 8).map((f) => `• \`${f.path}\`: ${f.description}`).join("\n");
    return `Here's the high-level folder structure:\n\n${list}\n\nAsk about a specific folder for more detail.`;
  }

  if (/tech|stack|framework|library|dependenc|tool/.test(q)) {
    const byCat = new Map<string, string[]>();
    for (const t of technologies) {
      if (!byCat.has(t.category)) byCat.set(t.category, []);
      byCat.get(t.category)!.push(t.name);
    }
    const lines = Array.from(byCat.entries()).map(
      ([cat, names]) => `**${cat[0].toUpperCase() + cat.slice(1)}:** ${names.join(", ")}`
    );
    return `Detected tech stack:\n\n${lines.join("\n\n")}`;
  }

  if (/frontend|ui|component|react|vue|angular|svelte|client|browser/.test(q)) {
    const fe = technologies.filter((t) => t.category === "frontend");
    if (fe.length) {
      return `The frontend is built with **${fe.map((t) => t.name).join(", ")}**${techNames.includes("Tailwind CSS") ? ", styled with Tailwind CSS" : ""}. Components live in \`src/components\` and pages in \`src/pages\` (or \`src/app\` for Next.js App Router).`;
    }
    return `No frontend framework was detected — this may be a backend, library, or CLI project.`;
  }

  if (/test|spec|jest|vitest|cypress|playwright|coverage|qa/.test(q)) {
    const tests = technologies.filter((t) => t.category === "testing");
    if (tests.length) {
      return `Testing is handled by **${tests.map((t) => t.name).join(", ")}**. Test files are co-located with source or in \`src/__tests__\` / \`src/tests\`. Run them with \`npm test\` or the framework-specific command in \`package.json\` scripts.`;
    }
    return `No test framework was detected. The project may rely on manual testing or tests live in a separate CI pipeline.`;
  }

  if (/deploy|ci|cd|docker|kubernetes|vercel|netlify|aws|pipeline/.test(q)) {
    const infra = technologies.filter((t) => t.category === "infrastructure");
    if (infra.length) {
      return `Deployment stack: **${infra.map((t) => t.name).join(", ")}**. ${infra.some((t) => t.name === "Docker") ? "The Dockerfile defines the container image." : ""}${infra.some((t) => t.name === "Kubernetes") ? "Kubernetes manifests are usually in \`k8s/\` or \`deploy/\`." : ""}${infra.some((t) => t.name === "Vercel") ? "Vercel auto-deploys on every push to main." : ""} Check \`.github/workflows\` for CI pipeline definitions.`;
    }
    return `No explicit deployment tooling was detected. Check \`.github/workflows\` for GitHub Actions CI, or the README for deployment instructions.`;
  }

  if (/language|written in|programming/.test(q)) {
    const langs = technologies.filter((t) => t.category === "language");
    if (langs.length) return `This project is written in **${langs.map((t) => t.name).join(", ")}**.`;
    if (repo.language) return `The primary language is **${repo.language}**.`;
    return `The primary language couldn't be determined.`;
  }

  if (/readme|documentation|doc|guide/.test(q)) {
    return `The README is the best starting point — it usually covers installation, usage, and architecture. You can also check \`CONTRIBUTING.md\`, \`docs/\`, or inline code comments.`;
  }

  if (/star|popular|famous|trending|fork/.test(q)) {
    return `**${repo.fullName}** has ${formatCount(repo.stars)} stars and ${formatCount(repo.forks)} forks on GitHub${repo.topics.length ? `, tagged with: ${repo.topics.slice(0, 8).join(", ")}` : ""}.`;
  }

  if (/topic|tag|categor/.test(q)) {
    if (repo.topics.length) return `Repository topics: ${repo.topics.join(", ")}.`;
    return `No topics were set on this repository.`;
  }

  if (/license|licen[sc]e|open source|mit|apache|gpl/.test(q)) {
    return repo.license
      ? `This project is licensed under **${repo.license}**.`
      : `No license was detected — the code is technically all-rights-reserved by default.`;
  }

  return `Here's what I know about **${repo.fullName}**:\n\n${analysis.summary}\n\n**Purpose:** ${analysis.purpose}\n\nAsk me about the tech stack, architecture, a specific folder, the database, API design, testing, or deployment.`;
}
