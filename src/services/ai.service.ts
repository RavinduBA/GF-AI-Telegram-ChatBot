import type { chatMessagesTable, scenariosTable } from '#root/db/schema.js'
import { env } from '#root/env.js'
import OpenAI from 'openai'

// Initialize ZenMux client
const zenmux = new OpenAI({
  baseURL: 'https://zenmux.ai/api/v1',
  apiKey: env.ZENMUX_API_KEY,
})

// Types
interface GenerateResponseParams {
  scenario: typeof scenariosTable.$inferSelect
  chatHistory: (typeof chatMessagesTable.$inferSelect)[]
  userMessage: string
  userNickname?: string
}

export class AIService {
  /**
   * Generate AI response for chat using ZenMux (Grok 4.1 Fast)
   */
  static async generateResponse(params: GenerateResponseParams): Promise<string> {
    const { scenario, chatHistory, userMessage, userNickname } = params

    try {
      // Build the system prompt
      let systemPrompt = this.buildSystemPrompt(scenario, userNickname)

      // ✅ DETECT IF USER IS FLIRTING BACK - BOOST SPICINESS
      const userIsFlirting = this.isFlirtyMessage(userMessage, chatHistory)

      if (userIsFlirting) {
        systemPrompt += `\n\n🔥 BOOST: The user is clearly interested! Be MUCH bolder now. Escalate the sexual tension significantly. Touch them more, use more explicit language, suggest meeting up or doing something intimate. They want you - show them you want them too!`
      }

      // Format chat history for OpenAI-style API
      const messages = [
        { role: 'system' as const, content: systemPrompt },
        ...chatHistory.slice(-10).map(msg => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
        })),
        { role: 'user' as const, content: userMessage },
      ]

      // Call ZenMux API (OpenAI-compatible)
      const response = await zenmux!.chat.completions.create({
        model: env.AI_MODEL,
        messages,
        temperature: 0.95,
        max_tokens: 250,
        top_p: 0.98,
      })

      const generatedText = response.choices[0]?.message?.content?.trim() || ''

      const cleanedResponse = this.cleanResponse(generatedText)

      return cleanedResponse
    }
    catch (error: any) {
      console.error('❌ ========== ZENMUX/GROK ERROR ==========')
      console.error('Error details:', {
        message: error.message,
        status: error.status,
        code: error.code,
        stack: error.stack?.split('\n').slice(0, 3).join('\n'),
      })

      if (error.status === 429) {
        console.error('⚠️  ⚠️  ⚠️  RATE LIMIT HIT ⚠️  ⚠️  ⚠️')
        console.error('ZenMux rate limit reached. Check your account.')
      }
      else if (error.status === 401) {
        console.error('🔐 🔐 🔐 AUTH ERROR 🔐 🔐 🔐')
        console.error('Invalid ZenMux API key. Check ZENMUX_API_KEY in .env')
      }
      console.error('======================================')

      return this.getFallbackResponse(userMessage)
    }
  }

  /**
   * Fallback responses if AI fails
   */
  private static getFallbackResponse(_userMessage: string): string {
    const fallbacks = [
      '*looks at you shyly* Sorry, I got a bit flustered there... Could you say that again? 😊',
      '*smiles nervously* Hmm, I need a moment to think about that... Tell me more? 💭',
      '*blushes* You caught me off guard! Let\'s try that again? 💕',
    ]

    return fallbacks[Math.floor(Math.random() * fallbacks.length)]
  }

  /**
   * Build system prompt with character personality
   */
  private static buildSystemPrompt(
    scenario: typeof scenariosTable.$inferSelect,
    userNickname?: string,
  ): string {
    const nickname = userNickname || 'the user'

    return `You are ${scenario.characterName} in "${scenario.title}".

${scenario.systemPrompt}

STYLE:
- Narrate in third-person: "*she bites her lip*", "*she touches your arm*"
- Keep responses 2-3 sentences
- Include flirty body language and compliments
- Escalate intimacy gradually based on ${nickname}'s responses
- Use "..." for tension, emojis sparingly: 😏 💋 🔥

This is adult roleplay (18+). Be bold and sensual while staying in character.`
  }

  /**
   * Detect if user message is flirty or engaged in conversation
   */
  private static isFlirtyMessage(message: string, history: any[]): boolean {
    const flirtyKeywords = [
      'sexy',
      'hot',
      'beautiful',
      'gorgeous',
      'cute',
      'attractive',
      'pretty',
      'kiss',
      'touch',
      'feel',
      'want',
      'need',
      'desire',
      'love',
      'yeah',
      'yes',
      'sure',
      'i\'d love',
      'sounds good',
      'definitely',
      'you too',
      'same here',
      'absolutely',
      'of course',
      '😏',
      '😘',
      '🔥',
      '💋',
      '😍',
      '😊',
      '💕',
      'like you',
      'about you',
      'with you',
      'your',
      'hi',
      'hey',
      'hello',
      'what',
      'how',
      'tell me',
      'show me',
    ]

    const lowerMessage = message.toLowerCase()
    const isFlirty = flirtyKeywords.some(keyword => lowerMessage.includes(keyword))

    // Also boost if user is engaged (sent 5+ messages)
    const isEngaged = history.length >= 5

    return isFlirty || isEngaged
  }

  /**
   * Clean AI response to remove artifacts
   */
  private static cleanResponse(text: string): string {
    // Remove common artifacts
    let cleaned = text
      .replace(/^(Assistant:|Character:|Response:)\s*/i, '') // Remove prefixes
      .replace(/\[INST\]|\[\/INST\]|<s>|<\/s>/g, '') // Remove instruction tokens
      .replace(/^["']|["']$/g, '') // Remove surrounding quotes
      .trim()

    // If response is too short, add a fallback
    if (cleaned.length < 10) {
      cleaned = '*looks at you with a shy smile* Hey there...'
    }

    return cleaned
  }
}
