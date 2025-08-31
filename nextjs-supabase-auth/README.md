# Next.js Supabase Auth

This project is a secure signup system using Supabase Auth and Postgres in a Next.js application. It provides user authentication and profile management features.

## Features

- User registration and login using Supabase Auth
- Profile management with the ability to update user details
- Middleware for protecting routes that require authentication

## Getting Started

### Prerequisites

- Node.js
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd nextjs-supabase-auth
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Set up environment variables:

   Create a `.env.local` file in the root directory and add your Supabase URL and API key:

   ```
   NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
   ```

### Running the Application

To start the development server, run:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Directory Structure

- `src/app`: Contains the application pages and layout.
- `src/components`: Contains reusable components for authentication and profile management.
- `src/lib`: Contains the Supabase client and TypeScript types.
- `src/utils`: Contains utility functions for authentication.
- `middleware.ts`: Middleware for handling authentication.
- `.env.local`: Environment variables for the project.

### License

This project is licensed under the MIT License.