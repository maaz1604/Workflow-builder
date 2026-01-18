# Workflow Builder

A visual workflow builder application using React Flow with AI-powered node execution, built with Next.js, TypeScript, and Trigger.dev.

## Features

✅ **Pixel-Perfect UI** - Weavy-inspired dark theme with glassmorphism effects  
✅ **6 Custom Node Types** - Text, Upload Image, Upload Video, LLM, Crop Image, Extract Frame  
✅ **Clerk Authentication** - Secure user authentication with protected routes  
✅ **PostgreSQL Database** - Workflow persistence with Prisma ORM  
✅ **React Flow Canvas** - Interactive drag-and-drop workflow builder  
✅ **Execution History** - Node-level execution tracking and status display  
✅ **Parallel Execution** - Independent nodes run concurrently via Trigger.dev  
✅ **Sample Workflow** - Pre-built "Product Marketing Kit Generator" demo  

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Flow Library**: React Flow
- **State Management**: Zustand
- **Authentication**: Clerk
- **Database**: PostgreSQL + Prisma
- **AI**: Google Gemini API
- **File Processing**: Transloadit (upload), FFmpeg (via Trigger.dev)
- **Task Orchestration**: Trigger.dev
- **Validation**: Zod
- **Icons**: Lucide React

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (local or cloud)
- Clerk account and API keys
- Google Gemini API key
- Transloadit account
- Trigger.dev account

## Setup Instructions

### 1. Clone and Install

```bash
cd workflow-builder
npm install
npm install -D prisma
```

### 2. Environment Variables

Create a `.env.local` file with the following:

```env
# Database
DATABASE_URL="postgresql://user:password@host:port/database?sslmode=require"

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# Google Gemini AI
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key

# Transloadit
NEXT_PUBLIC_TRANSLOADIT_KEY=your_transloadit_key
TRANSLOADIT_SECRET=your_transloadit_secret

# Trigger.dev (after initialization)
TRIGGER_API_KEY=your_trigger_api_key
TRIGGER_API_URL=your_trigger_api_url
```

### 3. Database Setup

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push

# (Optional) Open Prisma Studio
npx prisma studio
```

### 4. Initialize Trigger.dev

```bash
pnpm dlx trigger.dev@latest init -p your_project_id
```

Follow the prompts to set up Trigger.dev integration.

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Usage

### Building Workflows

1. **Drag Nodes** - Drag node types from the left sidebar onto the canvas
2. **Connect Nodes** - Click and drag from output handles to input handles
3. **Configure Nodes** - Click nodes to configure parameters (text, model, crop settings, etc.)
4. **Save Workflow** - Click "Save" in the right sidebar to persist to database
5. **Execute** - Click "Execute Workflow" to run all nodes via Trigger.dev

### Node Types

| Node | Description | Inputs | Outputs |
|------|-------------|--------|---------|
| **Text** | Simple text input | None | Text string |
| **Upload Image** | Image file upload with preview | None | Image URL |
| **Upload Video** | Video file upload with player | None | Video URL |
| **LLM** | AI text generation with Gemini | Text, Images | Generated text |
| **Crop Image** | FFmpeg image cropping | Image URL | Cropped image URL |
| **Extract Frame** | FFmpeg video frame extraction | Video URL | Frame image URL |

### Sample Workflow

The app includes a pre-built "Product Marketing Kit Generator" that demonstrates:
- **Branch A**: Image processing + LLM description generation
- **Branch B**: Video frame extraction  
- **Convergence**: Final marketing post generation using both branches

## API Routes

- `GET /api/workflows` - List all workflows
- `POST /api/workflows` - Create new workflow
- `GET /api/workflows/[id]` - Get specific workflow
- `PUT /api/workflows/[id]` - Update workflow
- `DELETE /api/workflows/[id]` - Delete workflow
- `POST /api/workflows/[id]/execute` - Execute workflow

## Project Structure

```
workflow-builder/
├── app/
│   ├── api/workflows/          # API routes
│   ├── layout.tsx              # Root layout with ClerkProvider
│   ├── page.tsx                # Main workflow builder page
│   └── globals.css             # Global styles
├── components/
│   ├── nodes/                  # Custom React Flow nodes
│   │   ├── TextNode.tsx
│   │   ├── UploadImageNode.tsx
│   │   ├── UploadVideoNode.tsx
│   │   ├── LLMNode.tsx
│   │   ├── CropImageNode.tsx
│   │   └── ExtractFrameNode.tsx
│   ├── LeftSidebar.tsx         # Node palette
│   ├── RightSidebar.tsx        # Workflow controls
│   └── WorkflowCanvas.tsx      # React Flow canvas
├── lib/
│   ├── prisma.ts               # Prisma client
│   ├── gemini.ts               # Gemini AI helper
│   ├── schemas.ts              # Zod validation schemas
│   └── sampleWorkflow.ts       # Pre-built workflow
├── store/
│   └── workflowStore.ts        # Zustand state management
├── prisma/
│   └── schema.prisma           # Database schema
├── middleware.ts               # Clerk authentication
└── tailwind.config.ts          # Tailwind configuration
```

## Database Schema

**Models**:
- `User` - User accounts (synced with Clerk)
- `Workflow` - Saved workflows (nodes + edges as JSON)
- `WorkflowHistory` - Historical workflow versions
- `WorkflowRun` - Execution records
- `NodeExecution` - Individual node execution logs

## Deployment

1. Set up environment variables on your hosting platform
2. Ensure PostgreSQL database is accessible
3. Run database migrations: `npx prisma db push`


