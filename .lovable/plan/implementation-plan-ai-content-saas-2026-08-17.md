# Implementation Plan - AI Content SaaS

Building a modern AI SaaS for message and comment generation with an admin approval workflow.

## User Features
- **Auth Flow**: Custom signup with "pending" status. Users must be approved by an admin to log in.
- **Dashboard**: Central hub with quick access to Message and Comment generators.
- **Message Generator**: AI-powered personalized outreach from YouTube transcripts.
- **Comment Generator**: 10 natural, positive comments from social media captions.
- **History**: Searchable history for both generated messages and comments.
- **Profile**: User settings and account status.

## Admin Features
- **Admin Dashboard**: Statistics (Total, Pending, Approved, Suspended).
- **User Management**: Approve, Reject, Suspend, Activate, and Delete users.

## Technical Tasks

### 1. Database Schema
- `profiles`: User information including `full_name`, `phone`, and `status` ('pending', 'approved', 'suspended').
- `user_roles`: Roles for users (specifically 'admin').
- `generations`: Store history of generated content (input, output, type).

### 2. Authentication & Authorization
- Implement `has_role` security definer function.
- Add RLS policies for user data and admin access.
- Implement a custom auth gate that checks user status.

### 3. Frontend Development
- **Routes**:
    - `/`: Landing page / Login / Signup.
    - `/_authenticated/dashboard`: Main dashboard.
    - `/_authenticated/message-generator`: Message tool.
    - `/_authenticated/comment-generator`: Comment tool.
    - `/_authenticated/history`: Generation history.
    - `/_authenticated/profile`: Profile settings.
    - `/_admin/dashboard`: Admin panel.
- **Components**: Sidebar, Feature cards, Generator forms, History tables.

### 4. AI Integration
- Create server functions using Lovable AI Gateway (GPT-5 or Gemini) to generate messages and comments.

## Visual Style
- **Theme**: Minimalist white/soft background.
- **UI Components**: Shadcn/UI for rounded cards, clean typography, and responsive design.
- **Feedback**: Sonner for toasts, Lucide for icons.

## Technical Details
- **Stack**: TanStack Start v1, React 19, Tailwind v4.
- **Backend**: Lovable Cloud (Supabase).
- **AI**: Lovable AI Gateway (openai/gpt-5-mini).
