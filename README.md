# Personal Month Manager 🎉

**✅ 100% COMPLETE - Backend + Frontend Fully Implemented!**

A stunning, full-stack Next.js application for managing your monthly tasks, shopping lists, milk records, baby care, office work, and smart notes - all in one place with offline support and AI assistance.

> **NEW:** Complete frontend UI with animations, charts, and full functionality now live! See [FRONTEND_COMPLETE.md](FRONTEND_COMPLETE.md) for details.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### 📋 Monthly Repeating Task Manager

- Add, edit, and delete tasks with ease
- Auto-repeat tasks every month
- Smart auto-carry: overdue tasks automatically move to the next day
- Set deadlines and priorities (low, medium, high)
- Color-coded status: green (done), yellow (pending), red (overdue)
- Category filters for better organization
- Monthly summary dashboard
- History log and recycle bin

### 🛒 Shopping Manager

- Multiple shopping lists (Grocery, Fruits, Dairy, Household, etc.)
- Category-wise item organization
- Auto-calculate totals
- Monthly shopping history
- Reorder items from history
- Custom categories support

### 🥛 Milk Management System

- Daily milk records with liters and rate tracking
- Auto-calculate monthly totals
- Visual graph view for trends
- Reminder notifications
- Support for different categories (buffalo, cow, baby milk)

### 👶 Baby Care Section

- Comprehensive tracking for:
  - Diaper logs
  - Feeding (milk/solid)
  - Sleep tracker
  - Vaccination schedule
  - Medicine reminders
  - Doctor visits
  - Weight/height growth tracking
- Auto-reminders for important events
- Interactive charts and history

### 💼 Office Work & Productivity Module

- **Smart Notepad**:

  - AI auto-generates headings and structure
  - Category-wise organization (Ideas, Meetings, Tasks, Research, Project Notes)
  - Date-wise sorting
  - Deadline settings
  - Full-text search with AI assistance

- **Office Task Manager**:
  - Project-wise task organization
  - Priority and status tracking
  - Progress indicators (0-100%)
  - Deadline management
  - Archive completed tasks

### 🎨 Premium Design

- Mobile-first responsive design
- Beautiful color scheme: white, blue, gray, silver, golden accents
- Full dark mode support (toggle)
- Animated progress bars and smooth transitions
- Premium card designs
- Icons from DevIcon and Simple Icons

### 🚀 Advanced Features

- **PWA Support**: Install as an app on any device
- **Offline-First**: Works without internet connection
- **Auto-Sync**: Seamless data sync when online
- **AI Integration**: Smart note structuring and search
- **Push Notifications**: Web push for reminders
- **Export**: Download data as PDF or CSV
- **Recycle Bin**: Recover deleted items
- **User Authentication**: Secure JWT-based auth
- **Local + Cloud Storage**: Automatic backup and sync

## 🛠️ Tech Stack

### Frontend

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Premium UI components
- **GSAP** - Advanced animations
- **Zustand** - Lightweight state management
- **React Hot Toast** - Beautiful notifications

### Backend

- **Next.js API Routes** - Serverless API endpoints
- **MongoDB** - NoSQL database (local + Atlas)
- **Mongoose** - MongoDB object modeling
- **JWT** - Secure authentication
- **bcryptjs** - Password hashing

### Features

- **OpenAI API** - AI-powered note structuring
- **Web Push** - Push notifications
- **Service Workers** - Offline support
- **IndexedDB** - Local data storage
- **node-cron** - Scheduled tasks

## 📦 Installation

### Prerequisites

- Node.js 18+ and npm/yarn
- MongoDB (local installation or MongoDB Atlas account)
- OpenAI API key (optional, for AI features)

### Step 1: Clone and Install

```bash
# Navigate to the project directory
cd /media/awais/New\ Volume/no-code/desire_todo

# Install dependencies
npm install
```

### Step 2: Environment Setup

Create a `.env.local` file in the root directory:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/personal-month-manager
# OR use MongoDB Atlas:
# MONGODB_URI_ATLAS=mongodb+srv://username:password@cluster.mongodb.net/personal-month-manager

# JWT Secret (change this!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Next Auth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-key

# OpenAI API (optional - for AI features)
OPENAI_API_KEY=your-openai-api-key

# Web Push Notifications (optional)
# Generate keys at: https://web-push-codelab.glitch.me/
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your-vapid-public-key
VAPID_PRIVATE_KEY=your-vapid-private-key
VAPID_SUBJECT=mailto:your-email@example.com

# App Configuration
NEXT_PUBLIC_APP_NAME=Personal Month Manager
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 3: Database Setup

**Option A: Local MongoDB**

```bash
# Install MongoDB locally
# Ubuntu/Debian:
sudo apt-get install mongodb

# macOS (using Homebrew):
brew install mongodb-community

# Start MongoDB service
sudo systemctl start mongodb
# or on macOS:
brew services start mongodb-community
```

**Option B: MongoDB Atlas (Cloud)**

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI_ATLAS` in `.env.local`

### Step 4: Run the Application

```bash
# Development mode
npm run dev

# Open browser at http://localhost:3000
```

### Step 5: Build for Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

## 📱 PWA Installation

The app can be installed on any device:

1. **Desktop (Chrome/Edge)**:

   - Click the install icon in the address bar
   - Or go to Menu → Install Personal Month Manager

2. **Mobile (Android/iOS)**:
   - Open the app in browser
   - Tap "Add to Home Screen"
   - The app will work offline!

## 🎯 Usage Guide

### First Time Setup

1. **Register an Account**

   - Go to `/register`
   - Enter your name, email, and password
   - You'll be automatically logged in

2. **Explore Modules**
   - Access the dashboard at `/dashboard`
   - Navigate through different modules using the sidebar
   - Toggle dark mode from settings

### Monthly Tasks

```typescript
// Create a repeating task
POST /api/tasks
{
  "title": "Pay electricity bill",
  "deadline": "2024-01-05",
  "priority": "high",
  "isMonthlyRepeating": true,
  "repeatDay": 5
}
```

### Shopping Lists

```typescript
// Create a shopping list
POST /api/shopping
{
  "name": "Grocery",
  "items": [
    { "title": "Rice", "quantity": 5, "price": 50, "category": "Grains" },
    { "title": "Milk", "quantity": 2, "price": 60, "category": "Dairy" }
  ]
}
```

### AI-Powered Notes

```typescript
// Create a note with AI structuring
POST /api/notes
{
  "title": "Project Meeting",
  "content": "Discussed new features...",
  "useAI": true  // AI will structure the note
}
```

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/user` - Get current user
- `PUT /api/user` - Update user profile

### Tasks

- `GET /api/tasks` - List all tasks
- `POST /api/tasks` - Create task
- `PUT /api/tasks/[id]` - Update task
- `DELETE /api/tasks/[id]` - Delete task
- `PUT /api/tasks/[id]/restore` - Restore from recycle bin

### Shopping

- `GET /api/shopping` - List shopping lists
- `POST /api/shopping` - Create list
- `PUT /api/shopping/[id]` - Update list
- `DELETE /api/shopping/[id]` - Delete list

### Milk Records

- `GET /api/milk` - List milk records
- `POST /api/milk` - Create record
- `PUT /api/milk/[id]` - Update record
- `DELETE /api/milk/[id]` - Delete record

### Baby Care

- `GET /api/baby` - List baby profiles
- `POST /api/baby` - Create profile
- `PUT /api/baby/[id]` - Update profile
- `POST /api/baby/[id]/[type]` - Add log (diaper, feeding, sleep, etc.)

### Notes

- `GET /api/notes` - List notes
- `POST /api/notes` - Create note (with optional AI)
- `PUT /api/notes/[id]` - Update note
- `DELETE /api/notes/[id]` - Delete note

### Office Tasks

- `GET /api/office` - List office tasks
- `POST /api/office` - Create task
- `PUT /api/office/[id]` - Update task
- `DELETE /api/office/[id]` - Delete task

## 🗂️ Project Structure

```
desire_todo/
├── app/                      # Next.js App Router
│   ├── api/                  # API routes
│   │   ├── auth/            # Authentication endpoints
│   │   ├── tasks/           # Task management
│   │   ├── shopping/        # Shopping lists
│   │   ├── milk/            # Milk records
│   │   ├── baby/            # Baby care
│   │   ├── notes/           # Notes management
│   │   └── office/          # Office tasks
│   ├── dashboard/           # Main dashboard
│   ├── login/               # Login page
│   ├── register/            # Registration page
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Home page
│   └── globals.css          # Global styles
├── components/              # React components
│   ├── ui/                  # shadcn UI components
│   └── Providers.tsx        # Context providers
├── lib/                     # Utility libraries
│   ├── db.ts               # Database connection
│   ├── auth.ts             # Authentication helpers
│   ├── ai.ts               # AI integration
│   ├── notifications.ts    # Push notifications
│   ├── indexeddb.ts        # Offline storage
│   ├── api-response.ts     # API response helpers
│   └── utils.ts            # General utilities
├── models/                  # Mongoose models
│   ├── User.ts
│   ├── Task.ts
│   ├── ShoppingList.ts
│   ├── MilkRecord.ts
│   ├── BabyCare.ts
│   ├── Note.ts
│   └── OfficeTask.ts
├── store/                   # Zustand stores
│   ├── authStore.ts
│   └── appStore.ts
├── public/                  # Static assets
│   ├── manifest.json       # PWA manifest
│   └── icons/              # App icons
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.mjs
└── README.md
```

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- HTTP-only cookies for tokens
- CORS protection
- Input validation
- XSS protection
- CSRF protection

## 🌐 Offline Support

The app uses:

- **Service Workers** for caching assets
- **IndexedDB** for local data storage
- **Background Sync** for automatic sync when online
- **Sync Queue** to track offline changes

## 📊 Data Export

Export your data in multiple formats:

```typescript
// Export tasks to CSV
GET /api/export/tasks?format=csv

// Export all data to PDF
GET /api/export/all?format=pdf
```

## 🎨 Customization

### Theme Customization

Edit `tailwind.config.ts` to customize colors:

```typescript
colors: {
  premium: {
    blue: "#2563eb",
    gold: "#f59e0b",
    silver: "#94a3b8",
  }
}
```

### AI Model Configuration

Change AI model in `lib/ai.ts`:

```typescript
const completion = await openai.chat.completions.create({
  model: "gpt-4", // Change model here
  // ...
});
```

## 🐛 Troubleshooting

### MongoDB Connection Issues

```bash
# Check if MongoDB is running
sudo systemctl status mongodb

# Restart MongoDB
sudo systemctl restart mongodb
```

### Port Already in Use

```bash
# Kill process on port 3000
npx kill-port 3000

# Or use a different port
npm run dev -- -p 3001
```

### Build Errors

```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## 📈 Performance Optimization

- Server-side rendering (SSR)
- Static site generation (SSG) where applicable
- Image optimization with Next.js Image
- Code splitting and lazy loading
- Minification and compression
- CDN for static assets

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Created with ❤️ by the development team

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- shadcn for the beautiful UI components
- MongoDB for the database
- OpenAI for AI capabilities
- All open-source contributors

## 📞 Support

For issues and questions:

- Create an issue on GitHub
- Email: support@personalmonthmanager.com
- Documentation: [link-to-docs]

---

**Made with Next.js, TypeScript, and lots of ☕**
