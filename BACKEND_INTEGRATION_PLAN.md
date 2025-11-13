# CareerAura Backend Integration Plan

Comprehensive plan for integrating frontend with backend APIs and ensuring responsive design.

---

## 🎯 Overview

**Goal:** Connect all frontend pages with backend APIs and ensure responsive design across all devices

**Backend URL:** `http://localhost:3001/api`
**Frontend URL:** `http://localhost:3000`

---

## 📋 Integration Tasks

### ✅ Task 1: Setup & Configuration
**Status:** In Progress

**Steps:**
1. Check environment variables (.env.local)
2. Verify backend is running
3. Test API connection
4. Ensure Firebase configuration is correct

**Environment Variables Needed:**
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

---

### 📝 Task 2: Authentication Integration

**Backend Endpoints:**
- `POST /api/auth/sync` - Sync user with Firebase

**Frontend Files:**
- `src/pages/login.tsx`
- `src/pages/signup.tsx`
- `src/hooks/useAuth.tsx`
- `src/contexts/AuthContext.tsx`

**Changes Needed:**
1. Update login to call Firebase Auth
2. After Firebase login, call `/api/auth/sync` to sync with backend
3. Store user data in context
4. Handle authentication errors
5. Add loading states

---

### 📊 Task 3: Dashboard Integration

**Backend Endpoints:**
- `GET /api/users/profile` - Get user profile
- `GET /api/resumes/history` - Get resume stats
- `GET /api/interviews/history` - Get interview stats
- `GET /api/jobs` - Get job applications
- `GET /api/portfolios/me` - Get portfolio data

**Frontend Files:**
- `src/pages/dashboard.tsx`

**Changes Needed:**
1. Fetch real user data on mount
2. Calculate stats from API responses
3. Display recent activity from multiple endpoints
4. Add loading skeletons
5. Handle empty states

---

### 📄 Task 4: Resume Module Integration

**Backend Endpoints:**
- `POST /api/resumes/upload` - Upload resume file
- `POST /api/resumes/analyze` - Analyze resume
- `GET /api/resumes/history` - Get analysis history
- `GET /api/resumes/:id` - Get specific resume
- `DELETE /api/resumes/:id` - Delete resume

**Frontend Files:**
- `src/pages/resume/index.tsx`
- `src/services/resumeService.ts`

**Changes Needed:**
1. Replace mock data with API calls
2. Implement file upload with progress
3. Display real analysis results
4. Show history from backend
5. Add delete functionality
6. Handle upload errors

---

### 🎤 Task 5: Interview Module Integration

**Backend Endpoints:**
- `POST /api/interviews/start` - Start interview session
- `POST /api/interviews/answer` - Submit answer
- `GET /api/interviews/session/:id` - Get session details
- `GET /api/interviews/history` - Get interview history

**Frontend Files:**
- `src/pages/interviews/index.tsx`
- `src/services/interviewService.ts`

**Changes Needed:**
1. Replace mock questions with API data
2. Implement session management
3. Submit answers to backend
4. Display real performance stats
5. Show history from backend
6. Add real-time feedback

---

### 🎨 Task 6: Portfolio Module Integration

**Backend Endpoints:**
- `POST /api/portfolios` - Create portfolio
- `GET /api/portfolios/me` - Get user's portfolio
- `PUT /api/portfolios/me` - Update portfolio
- `GET /api/portfolios/:username` - View public portfolio
- `GET /api/portfolios/templates` - Get templates

**Frontend Files:**
- `src/pages/portfolio/index.tsx`
- `src/services/portfolioService.ts`

**Current Issues:**
- ❌ Page throws error on load
- ❌ Mock data not properly structured

**Changes Needed:**
1. **FIX:** Handle case when portfolio doesn't exist
2. Create portfolio if not exists
3. Replace mock data with API calls
4. Implement project CRUD operations
5. Add skill management
6. Handle template selection
7. Add loading states

---

### 💼 Task 7: Jobs Module Integration

**Backend Endpoints:**
- `POST /api/jobs` - Create job entry
- `GET /api/jobs` - Get all jobs
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job
- `GET /api/jobs/statistics` - Get statistics

**Frontend Files:**
- `src/pages/jobs/index.tsx`
- `src/services/jobService.ts`

**Changes Needed:**
1. Replace mock applications with API data
2. Implement job CRUD operations
3. Add search and filters
4. Display real statistics
5. Add status updates
6. Handle empty states

---

### 💳 Task 8: Billing Module Integration

**Backend Endpoints:**
- `POST /api/billing/payment-intent` - Create payment
- `POST /api/billing/subscription` - Create subscription
- `GET /api/billing/payments` - Get payment history
- `GET /api/billing/plans` - Get pricing plans
- `GET /api/billing/subscription/status` - Get subscription status

**Frontend Files:**
- `src/pages/billing/index.tsx`
- `src/services/billingService.ts`

**Current Issues:**
- ❌ Page throws error on load
- ❌ Stripe integration not complete

**Changes Needed:**
1. **FIX:** Handle missing subscription data
2. Fetch real pricing plans from backend
3. Implement Stripe payment flow
4. Display real payment history
5. Show actual subscription status
6. Add upgrade/downgrade functionality
7. Handle payment errors

---

### ⚙️ Task 9: Settings Module Integration

**Backend Endpoints:**
- `GET /api/users/profile` - Get profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/avatar` - Upload avatar
- `PUT /api/users/password` - Change password
- `PUT /api/users/preferences` - Update preferences

**Frontend Files:**
- `src/pages/settings/index.tsx`
- `src/services/userService.ts`

**Changes Needed:**
1. Fetch real user data
2. Implement profile update
3. Add avatar upload
4. Handle password change
5. Save preferences to backend
6. Add validation
7. Show success/error messages

---

### 👨‍💼 Task 10: Admin Module Integration

**Backend Endpoints:**
- `GET /api/admin/users` - Get all users
- `GET /api/admin/analytics` - Get analytics
- `GET /api/admin/system-health` - Get system health
- `POST /api/admin/users/:id/block` - Block user
- `POST /api/admin/users/:id/unblock` - Unblock user

**Frontend Files:**
- `src/pages/admin/index.tsx`
- `src/services/adminService.ts`

**Changes Needed:**
1. Replace mock data with API calls
2. Implement user management
3. Display real analytics
4. Show actual system health
5. Add user actions (block/unblock)
6. Add search and filters
7. Handle admin permissions

---

### 📱 Task 11: Responsive Design Testing

**Devices to Test:**
- Mobile (320px - 640px)
- Tablet (640px - 1024px)
- Desktop (1024px+)

**Pages to Test:**
- Landing page
- Login/Signup
- Dashboard
- Resume module
- Interview module
- Portfolio module
- Jobs module
- Billing module
- Settings module
- Admin dashboard

**Common Issues to Fix:**
- Horizontal scroll on mobile
- Text overflow
- Button sizes too small
- Forms not usable on mobile
- Tables not scrollable
- Images not responsive
- Navigation not mobile-friendly

---

### 🐛 Task 12: Final Testing & Bug Fixes

**Testing Checklist:**
- [ ] All API calls work correctly
- [ ] Loading states display properly
- [ ] Error handling works
- [ ] Empty states show correctly
- [ ] Forms validate properly
- [ ] File uploads work
- [ ] Authentication flow is smooth
- [ ] Navigation works on all pages
- [ ] Responsive design is perfect
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Performance is good

---

## 🔧 Common Patterns

### API Call Pattern
```tsx
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);

useEffect(() => {
  const fetchData = async () => {
    try {
      setLoading(true);
      const result = await apiService.getData();
      setData(result);
    } catch (err) {
      setError(err.message);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  fetchData();
}, []);

if (loading) return <LoadingSkeleton />;
if (error) return <ErrorState message={error} />;
if (!data) return <EmptyState />;

return <DataDisplay data={data} />;
```

### Loading Skeleton Pattern
```tsx
const LoadingSkeleton = () => (
  <div className="animate-pulse space-y-4">
    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
    <div className="h-32 bg-gray-200 rounded"></div>
  </div>
);
```

### Error State Pattern
```tsx
const ErrorState = ({ message, onRetry }) => (
  <div className="text-center py-12">
    <ExclamationTriangleIcon className="h-12 w-12 text-red-500 mx-auto mb-4" />
    <h3 className="text-lg font-semibold text-text mb-2">Something went wrong</h3>
    <p className="text-text-light mb-4">{message}</p>
    <button onClick={onRetry} className="btn-primary">
      Try Again
    </button>
  </div>
);
```

### Empty State Pattern
```tsx
const EmptyState = ({ title, description, action }) => (
  <div className="text-center py-12">
    <Icon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
    <h3 className="text-xl font-bold text-text mb-2">{title}</h3>
    <p className="text-text-light mb-6">{description}</p>
    {action && (
      <button onClick={action.onClick} className="btn-primary">
        {action.label}
      </button>
    )}
  </div>
);
```

---

## 🚀 Getting Started

### 1. Start Backend
```bash
cd careeraura-backend
npm run start:dev
```

### 2. Start Frontend
```bash
cd careeraura-frontend
npm run dev
```

### 3. Test Connection
Open browser console and check for API calls

---

## 📝 Notes

- Always handle loading states
- Always handle error states
- Always handle empty states
- Use React Query for better caching
- Add optimistic updates where possible
- Show success messages for user actions
- Validate forms before submission
- Handle file uploads with progress
- Test on multiple devices
- Check browser console for errors

---

**Last Updated:** January 2024
**Status:** In Progress
**Current Task:** Setup & Configuration

