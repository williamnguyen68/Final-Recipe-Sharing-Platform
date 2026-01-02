# Final Recipe Sharing Platform

A modern recipe sharing platform built with Next.js and Supabase, featuring user authentication, recipe management, social interactions, and multi-language support.

## 🍳 Features

### Core Features
- **User Authentication**: Secure sign up/login with Supabase Auth
- **Recipe Management**: 
  - Create, edit, and delete recipes
  - Upload multiple images (up to 5 per recipe)
  - Add ingredients and step-by-step instructions
  - Set difficulty level, cook time, and servings
- **Recipe Discovery**:
  - Browse latest and trending recipes
  - Search recipes by name or ingredients
  - Filter by tags, difficulty, and cook time
- **Social Features**:
  - Like recipes
  - Comment on recipes
  - View user profiles
  - See liked recipes
- **User Profiles**:
  - Edit profile information
  - Upload/change avatar
  - View posted recipes
  - View liked recipes
- **Multi-language Support**: Vietnamese and English with easy language switching

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: TailwindCSS, shadcn/ui components
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Internationalization**: Custom i18n implementation
- **Date Formatting**: date-fns

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account (free tier works)

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/final-recipe-sharing-platform.git
cd final-recipe-sharing-platform
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the migrations in `supabase/migrations/`:
   - `001_initial_schema.sql`
   - `002_rls_policies.sql`
3. Go to Storage and create a bucket named `recipe-images` (public)
4. Set up Storage Policies to allow authenticated users to upload

### 4. Configure environment variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── feed/              # Recipe feed page
│   ├── profile/[id]/      # User profile page
│   ├── recipes/           # Recipe pages
│   │   ├── [id]/          # Recipe detail page
│   │   └── [id]/edit/     # Recipe edit page
│   └── search/            # Search page
├── components/            # React components
│   ├── auth/             # Authentication components
│   ├── ui/               # UI components (shadcn/ui)
│   └── ...               # Other components
├── lib/                   # Utility libraries
│   ├── i18n/             # Internationalization
│   └── supabase/         # Supabase client setup
├── supabase/
│   └── migrations/       # Database migrations
└── public/               # Static assets
```

## 🔐 Database Schema

The platform uses the following main tables:
- `profiles` - User profiles
- `recipes` - Recipe information
- `recipe_ingredients` - Recipe ingredients
- `recipe_steps` - Step-by-step instructions
- `recipe_images` - Additional recipe images
- `recipe_tags` - Recipe tags
- `likes` - User likes
- `comments` - Recipe comments

See `supabase/migrations/001_initial_schema.sql` for the complete schema.

## 🌐 Internationalization

The platform supports two languages:
- **Vietnamese (vi)** - Default
- **English (en)**

Users can switch languages using the language switcher in the navbar. All UI text is translated, including error messages and notifications.

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🐛 Troubleshooting

See `TROUBLESHOOTING.md` and `SETUP.md` for common issues and solutions.

## 📄 License

This project is open source and available under the MIT License.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Backend powered by [Supabase](https://supabase.com/)

---

Made with ❤️ for food lovers
# Final-Recipe-Sharing-Platform030126
# Final-Recipe-Sharing-Platform030126
