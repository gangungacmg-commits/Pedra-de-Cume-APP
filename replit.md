# Igreja Gestão - Church Member & Contribution Management

## Overview

This is a church management application ("Igreja-Contribuicoes-Gerenciamento") built for managing church members and their contributions. The system provides a complete dashboard for tracking donations, managing member information, and generating reports. The application supports both monetary contributions and material donations, with role-based access for administrators, pastors, and treasurers.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for dashboard analytics (bar charts, pie charts)
- **Build Tool**: Vite with path aliases (@/, @shared/, @assets/)

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (ESM modules)
- **Authentication**: Passport.js with Local Strategy, session-based auth using express-session
- **Session Storage**: connect-pg-simple for PostgreSQL session storage
- **Password Hashing**: scrypt-based implementation

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: `shared/schema.ts` (shared between client and server)
- **Migrations**: Drizzle Kit with `db:push` command

### Key Database Tables
- `users` - System users with roles (admin, pastor, tesoureiro)
- `members` - Church members with relationships to types, pastors, and offices
- `contributions` - Donation records (monetary and material)
- `member_types` - Configuration for member categories (Membro, Obreiro, Diácono, etc.)
- `pastores` - Pastor registry
- `officios` - Church offices/positions

### API Structure
- RESTful API defined in `shared/routes.ts` with typed endpoints
- Authentication endpoints: `/api/login`, `/api/logout`, `/api/user`
- Config CRUD: `/api/config/member-types`, `/api/config/pastores`, `/api/config/officios`
- Members CRUD: `/api/members`
- Contributions: `/api/contributions`
- Dashboard stats: `/api/stats`

### Development vs Production
- **Development**: Vite dev server with HMR, tsx for TypeScript execution
- **Production**: esbuild bundles server, Vite builds client to `dist/public`

## External Dependencies

### Database
- PostgreSQL (required, connection via `DATABASE_URL` environment variable)
- Session data stored in PostgreSQL via connect-pg-simple

### Environment Variables Required
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Session encryption key (optional, has fallback)

### Third-Party Libraries
- **UI**: Full shadcn/ui component set with Radix UI primitives
- **Date Handling**: date-fns with pt-BR locale support
- **Validation**: Zod for runtime type validation
- **HTTP Client**: Native fetch with custom `apiRequest` wrapper

### Replit-Specific Integrations
- `@replit/vite-plugin-runtime-error-modal` - Error overlay in development
- `@replit/vite-plugin-cartographer` - Development tooling
- `@replit/vite-plugin-dev-banner` - Development banner