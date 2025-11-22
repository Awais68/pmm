# 🎯 QUICK START GUIDE - Personal Month Manager

## ⚡ Fast Installation (5 minutes)

### Step 1: Navigate to Project

```bash
cd "/media/awais/New Volume/no-code/desire_todo"
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Setup Environment

```bash
# Copy example environment file
cp .env.local.example .env.local

# Edit .env.local with your favorite editor
nano .env.local
# OR
code .env.local
```

**Minimum required in .env.local:**

```env
MONGODB_URI=mongodb://localhost:27017/personal-month-manager
JWT_SECRET=your-super-secret-change-this
```

### Step 4: Start MongoDB (Choose One)

**Option A - Local MongoDB:**

```bash
# Ubuntu/Debian
sudo systemctl start mongodb

# macOS
brew services start mongodb-community

# Windows
net start MongoDB
```

**Option B - MongoDB Atlas (Cloud):**

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create cluster
4. Get connection string
5. Update `MONGODB_URI_ATLAS` in .env.local

### Step 5: Run the App

```bash
npm run dev
```

### Step 6: Open Browser

```
http://localhost:3000
```

## 🎉 That's it! You're ready to go!

---

## 📱 First Time User Guide

### 1. Register Account

- Navigate to `/register`
- Enter your name, email, password
- Click "Sign Up"
- You'll be auto-logged in

### 2. Explore Dashboard

- After login, you'll see the main dashboard
- 6 main modules available:
  - 📋 Monthly Tasks
  - 🛒 Shopping Lists
  - 🥛 Milk Records
  - 👶 Baby Care
  - 💼 Office Work
  - 📝 Smart Notes

### 3. Try Monthly Tasks

- Click "Monthly Tasks" module
- Click "Add Task" (when frontend is connected)
- Set title, deadline, priority
- Enable "Monthly Repeating" for recurring tasks
- Tasks auto-carry to next day if overdue

### 4. Create Shopping List

- Go to Shopping module
- Create a new list (e.g., "Weekly Grocery")
- Add items with quantity and price
- Total calculates automatically
- Mark items as completed while shopping

### 5. Test AI Notes (Optional)

- Go to Smart Notes
- Create a note with content
- Enable "Use AI" toggle
- AI will structure and categorize your note
- _Requires OpenAI API key_

---

## 🔧 Configuration Options

### MongoDB Options

**Local (Development):**

```env
MONGODB_URI=mongodb://localhost:27017/personal-month-manager
```

**Atlas (Production):**

```env
MONGODB_URI_ATLAS=mongodb+srv://username:password@cluster.mongodb.net/personal-month-manager
```

### Security Setup

```env
# Generate a strong secret:
JWT_SECRET=$(openssl rand -base64 32)
NEXTAUTH_SECRET=$(openssl rand -base64 32)
```

### Optional Features

**AI-Powered Notes:**

```env
OPENAI_API_KEY=sk-...your-key
```

**Push Notifications:**
Generate keys at: https://web-push-codelab.glitch.me/

```env
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your-public-key
VAPID_PRIVATE_KEY=your-private-key
VAPID_SUBJECT=mailto:your-email@example.com
```

---

## 🧪 Testing the API

### Using curl:

**Register:**

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

**Login:**

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Create Task (use token from login):**

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"title":"Test Task","deadline":"2024-12-31","priority":"high"}'
```

### Using Postman:

1. Import the API.md as documentation
2. Set Authorization to Bearer Token
3. Use token from login response
4. Test all endpoints

---

## 🐛 Common Issues & Solutions

### Issue: "Cannot connect to MongoDB"

**Solution:**

```bash
# Check if MongoDB is running
sudo systemctl status mongodb

# Start it if not running
sudo systemctl start mongodb

# Or use MongoDB Atlas instead
```

### Issue: "Port 3000 already in use"

**Solution:**

```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
npm run dev -- -p 3001
```

### Issue: "Module not found" errors

**Solution:**

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

### Issue: TypeScript errors

**Solution:**
The TypeScript errors you see are expected before running `npm install`. They will be resolved once dependencies are installed.

### Issue: "JWT token expired"

**Solution:**
Tokens expire after 30 days. Simply login again to get a new token.

---

## 📦 What's Included

### ✅ Complete Backend

- 7 database models (User, Task, Shopping, Milk, Baby, Note, Office)
- 20+ API endpoints
- JWT authentication
- MongoDB integration
- Offline support with IndexedDB

### ✅ Frontend Foundation

- Next.js 14 with App Router
- TypeScript setup
- Tailwind CSS + shadcn/ui components
- Zustand state management
- Dark mode support
- Responsive design

### ✅ PWA Features

- Service worker configuration
- Offline caching
- Install prompts
- Background sync

### ✅ AI Integration

- OpenAI integration for notes
- Auto-structuring content
- Smart categorization

### ✅ Documentation

- README.md - Complete guide
- SETUP.md - Development guide
- API.md - API documentation
- This QUICKSTART.md

---

## 🚀 Next Steps

### For Development:

1. **Connect Frontend to APIs:**

   - Task management UI → `/api/tasks`
   - Shopping lists UI → `/api/shopping`
   - All other modules follow the same pattern

2. **Add More Features:**

   - Email notifications
   - Calendar integration
   - Data export to PDF/CSV
   - Charts and analytics
   - Shared lists

3. **Customize Design:**
   - Edit `tailwind.config.ts` for colors
   - Modify components in `components/ui/`
   - Add custom animations

### For Production:

1. **Build for deployment:**

   ```bash
   npm run build
   npm start
   ```

2. **Deploy to Vercel:**

   ```bash
   npm i -g vercel
   vercel
   ```

3. **Environment Variables:**

   - Set all variables in hosting platform
   - Use production MongoDB URI
   - Enable proper CORS

4. **Security Checklist:**
   - [ ] Change all secrets
   - [ ] Enable HTTPS
   - [ ] Set up rate limiting
   - [ ] Configure CORS properly
   - [ ] Add input validation
   - [ ] Enable CSP headers

---

## 💡 Tips & Tricks

### Development:

- Use `npm run dev` for hot reload
- Check browser console for errors
- Use React DevTools for debugging
- MongoDB Compass for database inspection

### Performance:

- Images auto-optimized by Next.js
- API routes are serverless
- Client-side caching enabled
- Service worker caches assets

### Offline Mode:

- App works without internet
- Data syncs when back online
- IndexedDB stores local data
- Background sync handles updates

---

## 📞 Support & Resources

### Documentation

- Main README: `README.md`
- Setup Guide: `SETUP.md`
- API Docs: `API.md`

### Tech Stack Links

- [Next.js Docs](https://nextjs.org/docs)
- [MongoDB Docs](https://docs.mongodb.com/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com/)

### Community

- Open issues on GitHub
- Check existing documentation
- Review API.md for endpoints

---

## ✨ Features At A Glance

| Module    | Features                                         | Status        |
| --------- | ------------------------------------------------ | ------------- |
| Tasks     | Auto-repeat, Smart carry, Priorities, Categories | ✅ API Ready  |
| Shopping  | Multi-lists, Auto-total, History, Categories     | ✅ API Ready  |
| Milk      | Daily records, Monthly totals, Graphs            | ✅ API Ready  |
| Baby Care | All tracking, Vaccinations, Growth charts        | ✅ API Ready  |
| Notes     | AI structuring, Categories, Search               | ✅ API Ready  |
| Office    | Projects, Progress, Deadlines                    | ✅ API Ready  |
| Auth      | JWT, Secure, Profile management                  | ✅ Complete   |
| PWA       | Offline, Install, Sync                           | ✅ Configured |
| UI        | Dark mode, Responsive, Animations                | ✅ Foundation |

---

## 🎯 Success Checklist

- [ ] Dependencies installed
- [ ] .env.local configured
- [ ] MongoDB running
- [ ] App starts without errors
- [ ] Can register a user
- [ ] Can login successfully
- [ ] Dashboard loads
- [ ] Can test API endpoints
- [ ] Dark mode works
- [ ] Ready to build features!

---

**Congratulations! Your Personal Month Manager is ready to use! 🎉**

Start by registering an account and exploring the modules. Happy organizing! 🚀
