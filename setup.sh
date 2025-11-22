#!/bin/bash

# Personal Month Manager - Setup Script

echo "🚀 Personal Month Manager Setup"
echo "================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js version: $(node -v)"
echo ""

# Check if MongoDB is installed
if command -v mongod &> /dev/null; then
    echo "✅ MongoDB is installed"
else
    echo "⚠️  MongoDB not found. You can use MongoDB Atlas instead."
fi

echo ""
echo "📦 Installing dependencies..."
npm install

echo ""
echo "📝 Setting up environment variables..."

if [ ! -f .env.local ]; then
    cp .env.local.example .env.local
    echo "✅ Created .env.local file"
    echo "⚠️  Please edit .env.local and add your configuration:"
    echo "   - MongoDB connection string"
    echo "   - JWT secret"
    echo "   - Optional: OpenAI API key for AI features"
    echo ""
else
    echo "⚠️  .env.local already exists, skipping..."
fi

echo ""
echo "🎨 Project structure:"
echo "   ✓ API routes created"
echo "   ✓ Database models ready"
echo "   ✓ UI components installed"
echo "   ✓ Authentication system configured"
echo "   ✓ Offline support enabled"

echo ""
echo "🏁 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env.local with your configuration"
echo "2. Start MongoDB (if using local): sudo systemctl start mongodb"
echo "3. Run development server: npm run dev"
echo "4. Open http://localhost:3000"
echo ""
echo "📚 Documentation:"
echo "   - README.md - Complete guide"
echo "   - SETUP.md - Development guide"
echo "   - API.md - API documentation"
echo ""
echo "Happy coding! 🎉"
