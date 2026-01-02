# Sistem Operasional Terpadu (SOT) — Biro Jasa

## Overview

This is a full-stack business operations management system for an Indonesian vehicle administration service bureau ("Biro Jasa"). The application handles transaction management, invoice generation, client/service master data, and operational reporting for vehicle-related administrative services like STNK renewals, vehicle name transfers, and tax payments.

The system is built as a monorepo with a React frontend and Express backend, using PostgreSQL for data persistence. It follows a traditional client-server architecture with REST APIs.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for dashboard analytics

The frontend uses a fixed sidebar layout pattern with the main content area scrollable. Path aliases are configured (`@/` for client/src, `@shared/` for shared code).

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: REST endpoints organized in `/api/*` routes
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Validation**: Zod schemas shared between frontend and backend
- **Build**: esbuild for production bundling, Vite for development

The backend serves both the API and static files in production. In development, Vite middleware handles frontend hot module replacement.

### Data Layer
- **Database**: PostgreSQL (configured via DATABASE_URL environment variable)
- **Schema Location**: `shared/schema.ts` - contains all table definitions using Drizzle ORM
- **Migrations**: Drizzle Kit with `db:push` command for schema synchronization
- **Key Entities**:
  - `clients` - Customer/nasabah data
  - `services` - Service types with default pricing
  - `transactions` - Main business transactions (kwitansi)
  - `invoices` - Generated invoices from transactions

### Shared Code
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts` - Database schema and Zod insert schemas
- `routes.ts` - API route definitions with Zod validation schemas

### Key Design Decisions
1. **Monorepo Structure**: Client, server, and shared code in one repository for easier type sharing
2. **Type-Safe API**: Zod schemas defined in shared routes ensure validation consistency
3. **Status-Based Workflow**: Transactions follow DRAFT → DITERBITKAN → DIBAYAR → VOID lifecycle
4. **Indonesian Business Domain**: All field names and UI text in Indonesian (Bahasa Indonesia)

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Schema management and query building
- **connect-pg-simple**: Session storage for Express sessions

### UI Libraries
- **Radix UI**: Accessible component primitives (dialogs, dropdowns, forms, etc.)
- **Shadcn/ui**: Pre-styled component collection using Radix
- **Recharts**: Chart library for dashboard visualizations
- **Lucide React**: Icon library

### Development Tools
- **Vite**: Frontend build tool and dev server
- **esbuild**: Production bundling for server code
- **TypeScript**: Full type coverage across the stack

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal**: Error overlay for development
- **@replit/vite-plugin-cartographer**: Replit integration (development only)
- **@replit/vite-plugin-dev-banner**: Development banner (development only)