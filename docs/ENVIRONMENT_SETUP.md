# Environment Setup Guide

## Prerequisites

- **Node.js**: 16.0 or higher
- **npm**: 8.0 or higher (comes with Node.js)
- **Git**: For version control
- **Supabase Account**: Free tier at [supabase.com](https://supabase.com)
- **Text Editor**: VS Code (recommended), Sublime, or similar

## Step-by-Step Setup

### 1. Install Node.js

**Windows**:
1. Go to [nodejs.org](https://nodejs.org)
2. Download LTS version
3. Run installer
4. Verify installation:
   ```bash
   node --version
   npm --version
   ```

**macOS**:
```bash
# Using Homebrew
brew install node

# Or download from nodejs.org
```

**Linux**:
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nodejs npm

# Or using nvm (recommended)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install --lts
```

### 2. Clone/Download Project

```bash
# If using Git
git clone https://github.com/your-repo/medexchange.git
cd medexchange

# Or extract the project folder
cd MedExchange
```

### 3. Create Free Supabase Account

1. Go to [supabase.com](https://supabase.com)
2. Click "Sign Up"
3. Use GitHub/Google/email
4. Create new project:
   - Name: "MedExchange"
   - Database password: Choose strong password
   - Region: Closest to you
   - Tier: Free (sufficient for development)
5. Wait for project to initialize (2-3 minutes)

### 4. Get Supabase Credentials

From Supabase Dashboard:
1. Go to Settings → API
2. Find:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **Anon Key**: (under "Project API keys")
3. Copy both values

### 5. Setup Database

1. In Supabase Dashboard, go to **SQL Editor**
2. Click **New query**
3. Copy entire contents of `backend/sql/schema.sql`
4. Paste into SQL editor
5. Click **Run**
6. Wait for completion (tables created, policies enabled)

### 6. Add Test Data (Optional)

1. In SQL Editor, click **New query**
2. Copy entire contents of `backend/sql/test_data.sql`
3. Paste and click **Run**

### 7. Setup Frontend

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# This creates node_modules folder (~600MB)
# Takes 2-5 minutes depending on internet
```

### 8. Create Environment File

In `MedExchange/frontend` directory:

1. Create file: `.env.local` (note the DOT at start)
2. Add your Supabase credentials:
   ```
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
3. Save the file

### 9. Create Auth Users (Optional)

For testing with pre-made accounts:

1. In Supabase Dashboard → **Authentication**
2. Click **+ Create new user**
3. Create users:

**Admin**:
```
Email: admin@central.hospital
Password: TestPassword123!
```

**Clinician**:
```
Email: sarah@central.hospital
Password: TestPassword123!
```

**Staff**:
```
Email: staff@central.hospital
Password: TestPassword123!
```

### 10. Run Development Server

```bash
# From MedExchange/frontend directory
npm run dev

# Output will show:
# Local: http://localhost:3000
# Press 'o' to open in browser
```

### 11. Access Application

1. Navigate to `http://localhost:3000`
2. Try logging in with one of the test accounts
3. Dashboard should load with hospital data

## Troubleshooting Setup

### "Cannot find module" error

```bash
# Delete node_modules and reinstall
rm -rf node_modules
rm package-lock.json
npm install
```

### ".env.local file not found"

Ensure:
- File is named `.env.local` (with dot)
- Located in `frontend/` directory
- Contains both VITE variables
- Restart dev server after creating

### "Supabase connection failed"

Check:
- Correct URL format: `https://xxxxx.supabase.co`
- Anon key is not the service role key
- Network connection working
- Firewall not blocking Supabase

### "Port 3000 already in use"

```bash
# Use different port
npm run dev -- --port 3001

# Or kill process using port 3000
# Windows: taskkill /F /IM node.exe
# macOS/Linux: lsof -ti:3000 | xargs kill -9
```

### Database queries return empty results

- Verify test_data.sql was executed
- Check hospital_id values match in profiles and patients
- Verify user's hospital_id is correct

## IDE Setup (VS Code Recommended)

### Install VS Code
1. Download from [code.visualstudio.com](https://code.visualstudio.com)
2. Install recommended extensions:
   ```
   - ES7+ React/Redux/React-Native snippets
   - Tailwind CSS IntelliSense
   - Prettier - Code Formatter
   - TypeScript Vue Plugin
   - PostgreSQL
   - Supabase
   ```

### VS Code Settings
Create `.vscode/settings.json`:
```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

## Development Workflow

### Daily Development

```bash
# Terminal 1: Start dev server
cd frontend
npm run dev

# Terminal 2: Check for errors
npm run build  # Periodic checks
```

### Making Changes

1. Edit React components in `src/`
2. Save file (auto-reload at localhost:3000)
3. Check console for errors
4. Test in browser

### Debugging

```javascript
// Add in React components
console.log('Debug info:', data)

// Use browser DevTools (F12)
// Network tab: Check API calls
// Application tab: Check localStorage
```

## Project File Locations

```
MedExchange/
├── frontend/
│   ├── src/
│   │   ├── pages/              ← Page components
│   │   ├── components/         ← Reusable components
│   │   ├── context/            ← AuthContext
│   │   ├── hooks/              ← useData, useAuth
│   │   ├── lib/                ← supabase.ts
│   │   ├── types/              ← TypeScript types
│   │   └── App.tsx             ← Main component
│   ├── .env.local              ← YOUR CREDENTIALS HERE
│   $├── package.json
│   └── vite.config.ts
├── backend/
│   ├── sql/
│   │   ├── schema.sql          ← Database setup
│   │   └── test_data.sql       ← Example data
│   └── functions/              ← Edge functions
└── docs/                        ← Documentation
```

## Important Notes

⚠️ **Never commit .env.local to Git**
- Add to `.gitignore` (already done)
- Each developer needs their own

⚠️ **Keep Supabase credentials secure**
- Don't share keys in Slack/email
- Use different keys for prod/dev

⚠️ **Start with Free Tier**
- Adequate for development/testing
- No credit card required
- Can upgrade anytime

## Next Steps

After setup:
1. ✅ Run development server
2. ✅ Test login with test accounts
3. ✅ Create test patient records
4. ✅ Test referral workflow
5. ✅ Read docs/README.md for full features

## Getting Help

### Documentation
- `docs/README.md` - Full system overview
- `docs/QUICKSTART.md` - Step-by-step guide
- `docs/API.md` - API reference
- `docs/ARCHITECTURE.md` - Technical architecture

### Common Issues
- Check browser console (F12) for errors
- Check Typescript for type errors
- Verify database changes in Supabase SQL editor
- Check network tab for API calls

### Resources
- [Supabase Documentation](https://supabase.com/docs)
- [React Documentation](https://react.dev)
- [TailwindCSS Documentation](https://tailwindcss.com)
- [Vite Documentation](https://vitejs.dev)

---

**Setup Time**: ~15-20 minutes  
**Storage**: ~800MB (node_modules)  
**RAM Required**: 4GB minimum
