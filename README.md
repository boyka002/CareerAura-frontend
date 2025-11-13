# CareerAura Frontend

A production-ready frontend MVP for CareerAura, an AI-powered career guidance platform built with Next.js 14, TypeScript, and Tailwind CSS.

## 🚀 Features

- **AI Resume Analysis**: Upload and analyze resumes with detailed feedback
- **Interview Practice**: AI-powered mock interviews with real-time feedback
- **Portfolio Builder**: Create stunning professional portfolios
- **Job Tracker**: Track job applications and manage your job search
- **Firebase Authentication**: Secure user authentication with Google OAuth
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **TypeScript**: Full type safety throughout the application
- **TanStack Query**: Efficient data fetching and caching

## 🛠️ Technology Stack

- **Framework**: Next.js 14 with Pages Router
- **Language**: TypeScript 5.x with strict mode
- **Styling**: Tailwind CSS 3.x with custom design system
- **State Management**: TanStack React Query v5
- **Forms**: react-hook-form v7 with zod validation
- **Authentication**: Firebase Auth v10
- **HTTP Client**: Axios with interceptors
- **UI Components**: Headless UI for accessibility

## 📋 Prerequisites

- Node.js 18.x or higher
- npm, yarn, or pnpm
- Firebase project with Authentication and Storage enabled
- CareerAura backend API running

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd careeraura-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local` and add your configuration:
   ```env
   # Firebase Configuration
   NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

   # API Configuration
   NEXT_PUBLIC_API_BASE_URL=https://api.careeraura.in
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Auth/           # Authentication components
│   ├── Layout/         # Layout components
│   ├── Resume/         # Resume-related components
│   ├── Portfolio/      # Portfolio components
│   ├── Interview/      # Interview components
│   ├── Jobs/           # Job tracker components
│   └── UI/             # Base UI components
├── contexts/           # React contexts
├── hooks/              # Custom React hooks
├── lib/                # Utility libraries
│   ├── api.ts          # API client configuration
│   ├── firebase.ts     # Firebase configuration
│   └── utils.ts        # Utility functions
├── pages/              # Next.js pages (Pages Router)
├── styles/             # Global styles and CSS
├── types/              # TypeScript type definitions
└── utils/              # Helper functions
```

## 🎨 Design System

The application uses a custom design system with the following color palette:

- **Primary**: `#0f62fe` (Main brand color)
- **Primary 700**: `#0b4ed6` (Hover states)
- **Accent**: `#7c4dff` (Secondary actions)
- **Background Soft**: `#f8fafc` (Light background)
- **Card**: `#ffffff` (Card backgrounds)
- **Text**: `#0b1220` (Primary text)
- **Muted**: `#6b7280` (Secondary text)

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 🔍 Linting and Formatting

```bash
# Run ESLint
npm run lint

# Fix ESLint issues
npm run lint:fix

# Check TypeScript types
npm run type-check
```

## 🚀 Building for Production

```bash
# Build the application
npm run build

# Start production server
npm run start
```

## 📦 Deployment

### Vercel (Recommended)

1. Connect your repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Other Platforms

1. Build the application: `npm run build`
2. Upload the `.next` folder and other necessary files
3. Set environment variables on your hosting platform
4. Run `npm start` to start the production server

## 🔐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase API key | Yes |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase auth domain | Yes |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID | Yes |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | Yes |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID | Yes |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase app ID | Yes |
| `NEXT_PUBLIC_API_BASE_URL` | Backend API base URL | Yes |
| `NEXT_PUBLIC_ANALYTICS_ID` | Google Analytics ID | No |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry error tracking DSN | No |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit your changes: `git commit -am 'Add new feature'`
4. Push to the branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support, email support@careeraura.in or create an issue in the repository.
