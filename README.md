<h1 align="center"> AI Girlfriend Telegram Bot</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-20+-green.svg" alt="Node.js">
  <img src="https://img.shields.io/badge/TypeScript-5.9-blue.svg" alt="TypeScript">
  <img src="https://img.shields.io/badge/grammY-Latest-orange.svg" alt="grammY">
  <img src="https://img.shields.io/badge/PostgreSQL-15-blue.svg" alt="PostgreSQL">
</p>

<p align="center">
  An AI-powered adult chat bot for Telegram with interactive scenarios, premium subscriptions, and monetization features.
</p>

---

## 🎉 Recent Updates (December 2025)

### **🤖 Advanced AI Chat System**
- ✅ **OpenRouter Integration** - Multi-model AI support (free & paid tiers)
- ✅ **Balanced Prompt Architecture** - AI respects user input while following story
- ✅ **5-Step Progression System** - Natural conversation flow with personality
- ✅ **User-First Philosophy** - AI answers questions before pursuing objectives
- ✅ **12 Scenarios Ready** - All scenarios have complete AI personalities

### **Key Improvements**
- 🎯 AI no longer ignores user questions
- 🎯 Natural conversations instead of scripted responses
- 🎯 Flexible step system that adapts to user input
- 🎯 Better context management and message history
- 🎯 Comprehensive documentation (see `AI_PROMPT_BALANCING.md`)

---

## ✨ Features

### 🤖 **Bot Core**
- ✅ Built with [grammY](https://grammy.dev/) framework
- ✅ TypeScript for type safety
- ✅ Polling & Webhook modes
- ✅ Graceful shutdown handling
- ✅ Advanced error handling
- ✅ Structured logging with [Pino](https://github.com/pinojs/pino)
- ✅ Hot reload in development mode

### 👥 **User Management**
- ✅ User registration & authentication
- ✅ 18+ age verification & terms acceptance
- ✅ Complete onboarding flow (gender selection, nickname entry)
- ✅ Multi-language support (English, Spanish, French)
- ✅ User profile with activity tracking
- ✅ Session management

### 🎭 **Scenarios & AI Chat System**
- ✅ Free scenarios (4 available)
- ✅ Premium scenarios (8 exclusive)
- ✅ **Advanced AI chat with OpenRouter integration**
- ✅ **5-step progressive scenario system**
- ✅ **User-respecting AI prompts** (answers questions before pursuing objectives)
- ✅ Scenario browsing & details
- ✅ Character-based interactions with personality
- ✅ Progress tracking & step advancement
- ✅ Message history & context management
- ✅ Natural conversation flow

### 💎 **Monetization**
- ✅ Premium subscriptions (4 tiers: 1 week, 2 weeks, 1 month, 3 months)
- ✅ Message credit system
- ✅ Message packs (6 options: 30 to 5000 messages)
- ✅ Telegram Stars payment integration (ready)
- ✅ Transaction tracking
- ✅ Promo code system (database ready)

### 🤝 **Referral Program**
- ✅ Unique referral codes per user
- ✅ Referral tracking & statistics
- ✅ Bonus rewards system
- ✅ UTM campaign tracking

### 👨‍💼 **Admin Panel** 🆕
- ✅ **Channel-based admin system** (collaborate with team)
- ✅ **User Management** - View, ban/unban, search users
- ✅ **Statistics Dashboard** - Real-time user analytics
- ✅ **Broadcast System** - Send messages to all users
- ✅ **Triple-layer security** (Channel ID + User ID + Role)
- ✅ **Full audit trail** via channel history
- 📋 Scenario management (coming soon)
- 📊 Advanced analytics (coming soon)
- ⚙️ System monitoring (coming soon)
- 📖 **[Setup Guide](ADMIN_SETUP.md)** | **[Quick Start](QUICK_START.md)** | **[Architecture](ARCHITECTURE.md)**

### 🗄️ **Database**
- ✅ PostgreSQL 15 with Docker
- ✅ Drizzle ORM for type-safe queries
- ✅ Automatic migrations
- ✅ Comprehensive schema (15+ tables)
- ✅ Seed data included

---

## 🚀 Quick Start

### **Prerequisites**

- **Node.js** 20+ ([Download](https://nodejs.org/))
- **pnpm** 10+ (Install: `npm install -g pnpm`)
- **Docker** & **Docker Compose** ([Download](https://www.docker.com/))
- **Telegram Bot Token** (Get from [@BotFather](https://t.me/BotFather))

---

### **Installation**

#### **1. Clone the Repository**
```bash
git clone https://github.com/kalanakt/FO3D972D8E41.git
cd FO3D972D8E41
```

#### **2. Install Dependencies**
```bash
pnpm install
```

This will automatically:
- Install all npm packages
- Generate Drizzle database migrations
- Set up Husky git hooks

#### **3. Setup Environment Variables**

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL=postgresql://bot_user:bot_password@localhost:5432/telegram_bot

# Bot Configuration
BOT_TOKEN=your_telegram_bot_token_here
BOT_MODE=polling
BOT_WEBHOOK=https://your-domain.com/webhook
BOT_WEBHOOK_SECRET=your_secret_key

# Server
SERVER_HOST=localhost
SERVER_PORT=3000

# AI Service Configuration (OpenRouter)
OPENROUTER_API_KEY=your_openrouter_api_key_here
AI_MODEL=mistralai/mistral-7b-instruct:free

# Logging
LOG_LEVEL=debug
DEBUG=true

# Admin Users (Telegram IDs in JSON array format)
BOT_ADMINS=[123456789,987654321]
```

**How to get your API keys:**

1. **Telegram Bot Token:**
   - Message [@BotFather](https://t.me/BotFather) on Telegram
   - Send `/newbot` and follow instructions
   - Copy the token and add to `BOT_TOKEN`

2. **OpenRouter API Key (for AI chat):**
   - Visit [OpenRouter.ai](https://openrouter.ai/)
   - Sign up for a free account
   - Go to [API Keys](https://openrouter.ai/keys)
   - Create a new key and copy it to `OPENROUTER_API_KEY`
   - Free tier includes: `mistralai/mistral-7b-instruct:free`

3. **Your Telegram ID (for admin access):**
   - Message [@userinfobot](https://t.me/userinfobot) on Telegram
   - Copy your ID and add it to `BOT_ADMINS`

#### **4. Start PostgreSQL Database**
```bash
docker-compose up -d
```

This will start PostgreSQL on `localhost:5432` with:
- Database: `telegram_bot`
- Username: `bot_user`
- Password: `bot_password`

#### **5. Run Database Migrations**
```bash
pnpm db:migrate
```

#### **6. Seed Database with Initial Data**

**Step 6a: Seed scenarios and base data**
```bash
pnpm db:seed
```

This populates:
- 4 Premium subscription plans
- 6 Message pack options
- 12 AI chat scenarios (4 free + 8 premium)

**Step 6b: Seed AI scenario steps**
```bash
npx tsx ./src/db/seeds/scenario-steps.seed.ts
```

This creates:
- 5 progressive steps per scenario (60 total steps)
- Balanced prompts that respect user input
- Natural conversation flow instructions

#### **7. Start the Bot**

**Development Mode** (with auto-reload):
```bash
pnpm dev
```

**Production Mode**:
```bash
pnpm start
```

**Quick Start** (skip type checking):
```bash
pnpm start:force
```

---

### **Verify Installation**

1. **Check if bot is running:**
   - You should see: `Bot running in polling mode`
   - Bot username will be displayed

2. **Test the bot:**
   - Open Telegram
   - Search for your bot
   - Send `/start`
   - You should see the terms & conditions screen

3. **Test AI chat:**
   - Complete onboarding (accept terms, select gender, enter nickname)
   - Browse scenarios and start a free one
   - Send a message - the AI should respond naturally
   - Ask the AI a direct question to test user-respecting prompts

4. **Check database:**
   ```bash
   docker exec -it fo3d972d8e41-postgres-1 psql -U bot_user -d telegram_bot -c "SELECT COUNT(*) FROM users;"
   ```

5. **Verify scenario steps:**
   ```bash
   docker exec -it fo3d972d8e41-postgres-1 psql -U bot_user -d telegram_bot -c "SELECT scenario_id, COUNT(*) FROM scenario_steps GROUP BY scenario_id;"
   ```
   - You should see 5 steps for each of the 12 scenarios

---

## 🤖 AI Configuration

### **OpenRouter Setup**

This bot uses [OpenRouter](https://openrouter.ai/) for AI-powered conversations. OpenRouter provides access to multiple AI models through a single API.

**Recommended Models:**

| Model | Cost | Best For |
|-------|------|----------|
| `mistralai/mistral-7b-instruct:free` | **FREE** | Testing & development |
| `meta-llama/llama-3.2-3b-instruct:free` | **FREE** | Alternative free option |
| `openai/gpt-3.5-turbo` | **Paid** | Production (better quality) |
| `anthropic/claude-3-haiku` | **Paid** | Production (fast & affordable) |

**To change the AI model:**
1. Update `AI_MODEL` in your `.env` file
2. Restart the bot
3. See [OpenRouter Models](https://openrouter.ai/models) for all options

**Free Tier Limitations:**
- Free models have rate limits (~20 requests/minute)
- If rate limited, bot will respond with a fallback message
- For production, consider upgrading to paid models

### **AI Prompt System**

The bot uses a **balanced prompt architecture** that:
- ✅ **Prioritizes user input** - Always answers user questions first
- ✅ **Respects conversation flow** - Doesn't force scripted responses
- ✅ **Maintains character** - Each scenario has unique personality
- ✅ **Progressive storytelling** - 5 steps guide the conversation naturally

**Key Files:**
- `src/services/ai.service.ts` - AI prompt builder with priority rules
- `src/db/seeds/scenario-steps.seed.ts` - Scenario step definitions
- `AI_PROMPT_BALANCING.md` - Detailed explanation of the system

**Customizing Prompts:**
1. Edit step prompts in `src/db/seeds/scenario-steps.seed.ts`
2. Run: `npx tsx ./src/db/seeds/delete-steps.ts` (clear old steps)
3. Run: `npx tsx ./src/db/seeds/scenario-steps.seed.ts` (seed new steps)
4. Restart the bot

---

## 📝 Available Scripts

### **Development**
```bash
pnpm dev              # Start bot in watch mode (auto-reload)
pnpm typecheck        # Run TypeScript type checking
pnpm lint             # Lint source code
pnpm format           # Auto-fix code formatting
```

### **Production**
```bash
pnpm build            # Compile TypeScript
pnpm start            # Start bot (with type checking)
pnpm start:force      # Start bot (skip type checking)
```

### **Database**
```bash
pnpm db:generate      # Generate new migrations from schema
pnpm db:migrate       # Run migrations to database
pnpm db:push          # Push schema changes directly (dev only)
pnpm db:seed          # Populate database with seed data

# AI Scenario Steps Seeding
npx tsx ./src/db/seeds/scenario-steps.seed.ts    # Seed AI scenario steps
npx tsx ./src/db/seeds/delete-steps.ts           # Delete all scenario steps
```

### **Helper Scripts**
```bash
.\scripts\view-users.ps1    # View all users in database (PowerShell)
```

---

## 📁 Project Structure

```
FO3D972D8E41/
├── drizzle/                      # Database migrations
│   ├── 0000_pretty_phantom_reporter.sql
│   ├── 0001_sour_gargoyle.sql
│   └── meta/                     # Migration metadata
│
├── images/                       # Project documentation images
│
├── locales/                      # i18n translation files
│   ├── en.ftl                    # English
│   ├── es.ftl                    # Spanish
│   └── fr.ftl                    # French
│
├── scripts/                      # Helper scripts
│   └── view-users.ps1            # Database viewer
│
├── src/
│   ├── bot/                      # Bot logic
│   │   ├── callback-data/        # Type-safe callback data
│   │   │   ├── change-language.ts
│   │   │   ├── menu.ts
│   │   │   ├── onboarding.ts     # ✨ NEW: Onboarding callbacks
│   │   │   ├── scenarios.ts
│   │   │   └── shop.ts
│   │   │
│   │   ├── features/             # Feature modules
│   │   │   ├── admin.ts          # Admin panel
│   │   │   ├── language.ts       # Language switching
│   │   │   ├── menu.ts           # Main menu & profile
│   │   │   ├── onboarding.ts     # ✨ NEW: Gender & nickname flow
│   │   │   ├── referrals.ts      # Referral program
│   │   │   ├── scenarios.ts      # AI chat scenarios
│   │   │   ├── shop.ts           # Shop & monetization
│   │   │   ├── unhandled.ts      # Fallback handler
│   │   │   └── welcome.ts        # Start command
│   │   │
│   │   ├── filters/              # Update filters
│   │   │   └── is-admin.ts
│   │   │
│   │   ├── handlers/             # Command handlers
│   │   │   ├── error.ts
│   │   │   └── commands/
│   │   │       └── setcommands.ts
│   │   │
│   │   ├── helpers/              # Helper functions
│   │   │   ├── keyboard.ts
│   │   │   └── logging.ts
│   │   │
│   │   ├── keyboards/            # Keyboard builders
│   │   │   ├── change-language.ts
│   │   │   └── start-menu.ts
│   │   │
│   │   ├── middlewares/          # Bot middlewares
│   │   │   ├── session.ts
│   │   │   └── update-logger.ts
│   │   │
│   │   ├── context.ts            # Context type definition
│   │   ├── i18n.ts               # i18n setup
│   │   └── index.ts              # Bot entry point
│   │
│   ├── db/                       # Database layer
│   │   ├── seeds/                # Seed scripts
│   │   │   ├── scenario-steps.seed.ts  # 🤖 AI scenario steps
│   │   │   └── delete-steps.ts         # Clear scenario steps
│   │   ├── index.ts              # Database connection
│   │   ├── schema.ts             # Drizzle schema (15+ tables)
│   │   └── seed.ts               # Main seed script
│   │
│   ├── server/                   # Web server (Hono)
│   │   ├── middlewares/
│   │   │   ├── logger.ts
│   │   │   ├── request-id.ts
│   │   │   └── request-logger.ts
│   │   ├── environment.ts
│   │   └── index.ts
│   │
│   ├── services/                 # Business logic
│   │   ├── ai.service.ts         # 🤖 OpenRouter AI integration
│   │   ├── chat.service.ts       # 💬 Chat & message management
│   │   ├── scenario.service.ts   # Scenario management
│   │   └── user.service.ts       # User management
│   │   └── user.service.ts       # User operations
│   │
│   ├── config.ts                 # App configuration
│   ├── env.ts                    # Environment validation
│   ├── logger.ts                 # Logger setup
│   └── main.ts                   # Application entry point
│
├── .env                          # Environment variables (create this)
├── compose.yml                   # Docker Compose config
├── drizzle.config.ts             # Drizzle configuration
├── eslint.config.js              # ESLint rules
├── package.json                  # Dependencies & scripts
├── pnpm-lock.yaml                # Lock file
├── pnpm-workspace.yaml           # pnpm workspace config
├── tsconfig.json                 # TypeScript config
├── ONBOARDING_IMPLEMENTATION.md  # ✨ NEW: Onboarding docs
└── README.md                     # This file
```

---

## 🎮 User Flow

### **First-Time User**
```
1. User sends /start
   ↓
2. Terms & Conditions (18+)
   ↓
3. User accepts terms
   ↓
4. Gender Selection (Male/Female/Other/Skip)
   ↓
5. Nickname Entry (with validation or skip)
   ↓
6. Welcome Message
   ↓
7. Main Menu (Profile, Scenarios, Shop, Referrals)
```

### **Returning User**
```
1. User sends /start
   ↓
2. Main Menu (skips onboarding)
```

---

## 🗄️ Database Schema

The bot uses **PostgreSQL** with **Drizzle ORM** and includes these tables:

- **users** - User accounts & onboarding data
- **admins** - Admin users with roles
- **scenarios** - AI chat scenarios
- **subscriptions** - Premium subscriptions
- **subscription_plans** - Available plans
- **message_credits** - User message balance
- **message_packs** - Purchasable message packs
- **transactions** - Payment history
- **referrals** - Referral relationships
- **user_activity_stats** - Usage statistics
- **user_scenario_progress** - Scenario tracking
- **content** - Photos/videos for scenarios
- **promo_codes** - Discount codes
- **broadcasts** - Admin broadcasts
- **premium_notifications** - Expiry alerts
- **utm_links** & **utm_clicks** - Campaign tracking

### **View Database Data**

```bash
# Connect to PostgreSQL
docker exec -it fo3d972d8e41-postgres-1 psql -U bot_user -d telegram_bot

# View users
SELECT telegram_id, first_name, gender, nickname, onboarding_completed FROM users;

# View scenarios
SELECT id, title, emoji, "isPremium" FROM scenarios;

# Exit
\q
```

Or use the helper script:
```powershell
.\scripts\view-users.ps1
```

---

## 🛠️ Technology Stack

### **Core**
- **Node.js** 20+ - Runtime
- **TypeScript** 5.9 - Type safety
- **pnpm** 10.23 - Package manager

### **Bot Framework**
- **grammY** - Telegram bot framework
- **@grammyjs/runner** - Long polling
- **@grammyjs/i18n** - Internationalization
- **@grammyjs/commands** - Command handling
- **@grammyjs/hydrate** - Data hydration
- **@grammyjs/parse-mode** - HTML/Markdown parsing
- **@grammyjs/auto-chat-action** - Typing indicators
- **callback-data** - Type-safe callbacks

### **Database**
- **PostgreSQL** 15 - Primary database
- **Drizzle ORM** - Type-safe queries
- **drizzle-kit** - Migration tool

### **Web Server**
- **Hono** - Ultrafast web framework
- **@hono/node-server** - Node.js adapter

### **Validation**
- **Zod** - Schema validation
- **Valibot** - Additional validation

### **Development**
- **TypeScript** - Type checking
- **ESLint** - Code linting (@antfu/eslint-config)
- **tsx** - TypeScript execution
- **tsc-watch** - Watch mode
- **Husky** - Git hooks
- **lint-staged** - Pre-commit linting

### **Logging**
- **Pino** - High-performance logger
- **pino-pretty** - Pretty printing

---

## 🌍 Internationalization

The bot supports multiple languages with fluent translations:

- 🇬🇧 **English** (en.ftl)
- 🇪🇸 **Spanish** (es.ftl)
- 🇫🇷 **French** (fr.ftl)

Users can change language at any time from their profile.

---

## 🔐 Security & Privacy

- ✅ 18+ age verification required
- ✅ Terms & conditions acceptance
- ✅ Chat history auto-deletion (privacy feature)
- ✅ Secure session management
- ✅ Environment variable validation
- ✅ Admin-only commands protected

---

## 🚧 Development Status

| Feature | Status | Notes |
|---------|--------|-------|
| **User Management** | ✅ Complete | Registration, profile, onboarding |
| **Onboarding Flow** | ✅ Complete | Gender & nickname selection |
| **Scenarios System** | ✅ Complete | Browse & view scenarios |
| **AI Chat Integration** | ✅ Complete | OpenRouter with balanced prompts |
| **Step Progression** | ✅ Complete | 5-step scenario system |
| **Message History** | ✅ Complete | Context-aware conversations |
| **Shop UI** | ✅ Complete | Plans & packs display |
| **Referral Program** | ✅ Complete | Tracking & statistics |
| **Admin Panel** | ⚠️ Partial | Basic commands only |
| **Payment Processing** | ❌ Pending | Telegram Stars integration |
| **Content Delivery** | ❌ Pending | Photo/video system |
| **Analytics Dashboard** | ❌ Pending | Admin metrics |

---
## 🤝 Contributing

This is a private project. If you have access and want to contribute:

1. Create a feature branch
2. Make your changes
3. Run tests: `pnpm lint && pnpm typecheck`
4. Submit a pull request

---

## 📄 License

MIT License - see LICENSE file for details

---

## ⚠️ Important Notes

- **Adult Content**: This bot is for 18+ users only
- **AI Generated**: All content is AI-generated and fictional
- **Privacy**: Chat histories are automatically deleted
- **Compliance**: Ensure compliance with local laws regarding adult content

---

## 🚀 Deployment

### **Docker Compose (Recommended)**

The project includes a `compose.yml` for easy deployment:

```bash
# Production deployment
docker-compose up -d
```
## 🎓 Need Help?

### **Common Questions**

**Q: How do I get a bot token?**
A: Message [@BotFather](https://t.me/BotFather) on Telegram and create a new bot.

**Q: How do I find my Telegram ID?**
A: Message [@userinfobot](https://t.me/userinfobot) on Telegram.

**Q: Can I use this in production?**
A: Yes! But you need to implement AI chat integration and payment processing first.

**Q: How do I add more languages?**
A: Create a new `.ftl` file in `locales/` (e.g., `de.ftl` for German).

**Q: Where do I add AI integration?**
A: Create `src/services/ai.service.ts` and implement OpenAI/Claude API calls.

---
