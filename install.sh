#!/bin/bash

echo "🚀 Personal Month Manager - Complete Setup"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if MongoDB is running
echo -e "${BLUE}📦 Step 1: Checking MongoDB...${NC}"
if pgrep -x "mongod" > /dev/null; then
    echo -e "${GREEN}✓ MongoDB is running${NC}"
else
    echo -e "${YELLOW}⚠ MongoDB is not running. Starting it...${NC}"
    sudo systemctl start mongodb || sudo service mongodb start
    sleep 3
    if pgrep -x "mongod" > /dev/null; then
        echo -e "${GREEN}✓ MongoDB started successfully${NC}"
    else
        echo -e "${YELLOW}⚠ Could not start MongoDB. Please start it manually.${NC}"
    fi
fi
echo ""

# Install dependencies
echo -e "${BLUE}📦 Step 2: Installing dependencies...${NC}"
npm install
echo -e "${GREEN}✓ Dependencies installed${NC}"
echo ""

# Build the app
echo -e "${BLUE}🔨 Step 3: Building the application...${NC}"
npm run build
echo -e "${GREEN}✓ Build complete${NC}"
echo ""

# Success message
echo -e "${GREEN}=========================================="
echo "✅ Setup Complete!"
echo "==========================================${NC}"
echo ""
echo "🎯 Quick Start Commands:"
echo ""
echo "  Development mode:"
echo -e "  ${BLUE}npm run dev${NC}"
echo ""
echo "  Production mode:"
echo -e "  ${BLUE}npm run build && npm start${NC}"
echo ""
echo "📱 Access your app at:"
echo -e "  ${BLUE}http://localhost:3000${NC}"
echo ""
echo "📚 Documentation:"
echo "  - README.md - Full documentation"
echo "  - QUICKSTART.md - Fast setup guide"
echo "  - FRONTEND_COMPLETE.md - Frontend features"
echo "  - API.md - API documentation"
echo ""
echo "💡 Tip: Make sure MongoDB is running before starting the app!"
echo ""
