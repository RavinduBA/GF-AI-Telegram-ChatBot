-- Migration: Remove scenario_steps table and simplify schema
-- Date: 2025-12-11
-- Description: Remove step progression, move AI prompts to scenarios table

-- Step 1: Add new columns to scenarios table
ALTER TABLE "scenarios" ADD COLUMN "character_name" varchar(255) DEFAULT 'AI Assistant' NOT NULL;
ALTER TABLE "scenarios" ADD COLUMN "system_prompt" text DEFAULT 'You are a helpful AI assistant.' NOT NULL;

-- Step 2: Drop totalSteps column (no longer needed)
ALTER TABLE "scenarios" DROP COLUMN IF EXISTS "total_steps";

-- Step 3: Drop currentStep from conversations table
ALTER TABLE "conversations" DROP COLUMN IF EXISTS "current_step";

-- Step 4: Drop currentStep from chat_messages table
ALTER TABLE "chat_messages" DROP COLUMN IF EXISTS "current_step";

-- Step 5: Drop scenario_steps table completely
DROP TABLE IF EXISTS "scenario_steps" CASCADE;
