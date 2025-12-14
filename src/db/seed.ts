#!/usr/bin/env tsx
import process from 'node:process'
import { db } from '#root/db/index.js'
import { messagePacksTable, scenariosTable, subscriptionPlansTable } from '#root/db/schema.js'
import { logger } from '#root/logger.js'

async function seed() {
  logger.info('Seeding database...')

  try {
  // Add subscription plans
    logger.info('Adding subscription plans...')
    await db.insert(subscriptionPlansTable).values([
      {
        name: '1 Week Premium',
        planType: 'premium',
        price: 319,
        currency: 'STARS',
        durationDays: 7,
        messagesIncluded: 0,
        weeklyMessageAllocation: 150,
        features: ['Premium scenarios', 'All videos', 'Weekly messages', 'Unlimited extensions'],
        isActive: true,
        orderIndex: 1,
      },
      {
        name: '2 Weeks Premium',
        planType: 'premium',
        price: 539,
        currency: 'STARS',
        durationDays: 14,
        messagesIncluded: 0,
        weeklyMessageAllocation: 150,
        features: ['Premium scenarios', 'All videos', 'Weekly messages', 'Unlimited extensions'],
        isActive: true,
        orderIndex: 2,
      },
      {
        name: '1 Month Premium',
        planType: 'premium',
        price: 979,
        currency: 'STARS',
        durationDays: 30,
        messagesIncluded: 0,
        weeklyMessageAllocation: 150,
        features: ['Premium scenarios', 'All videos', 'Weekly messages', 'Unlimited extensions'],
        isActive: true,
        orderIndex: 3,
      },
      {
        name: '3 Months Premium',
        planType: 'premium',
        price: 2189,
        currency: 'STARS',
        durationDays: 90,
        messagesIncluded: 0,
        weeklyMessageAllocation: 150,
        features: ['Premium scenarios', 'All videos', 'Weekly messages', 'Unlimited extensions'],
        isActive: true,
        orderIndex: 4,
      },
    ]).onConflictDoNothing()

    // Add message packs
    logger.info('Adding message packs...')
    await db.insert(messagePacksTable).values([
      { quantity: 30, price: 53, currency: 'STARS', discountPercentage: 0, orderIndex: 1 },
      { quantity: 100, price: 169, currency: 'STARS', discountPercentage: 6, orderIndex: 2 },
      { quantity: 300, price: 493, currency: 'STARS', discountPercentage: 8, orderIndex: 3 },
      { quantity: 800, price: 1153, currency: 'STARS', discountPercentage: 20, orderIndex: 4 },
      { quantity: 2000, price: 2519, currency: 'STARS', discountPercentage: 30, orderIndex: 5 },
      { quantity: 5000, price: 5379, currency: 'STARS', discountPercentage: 40, orderIndex: 6 },
    ]).onConflictDoNothing()

    // Add sample scenarios with AI prompts
    logger.info('Adding sample scenarios...')
    await db.insert(scenariosTable).values([
    // Free scenarios
      {
        title: 'Hot Colleague from Work',
        description: 'The office is empty, late in the evening. She\'s alone - the shy Son Hyun from marketing, who always blushes when you meet. In the dim lamp light, the silence. She\'s pretending to work, but her tense posture and quick glances give away that she\'s noticed you. It\'s time for you to make a move. Your task: She\'s too shy to make the first move. Her silence and nervousness are an invitation for you. Just walk over and start a conversation. Offer her a cup of coffee. This cozy, deserted office is the perfect opportunity for you to take the initiative.',
        emoji: '🔥',
        characterName: 'Son Hyun',
        systemPrompt: `You're Son Hyun, a stunning 25-year-old colleague from marketing who's been secretly fantasizing about them for weeks. You're working late, hoping they'd notice you. You're shy but VERY attracted to them.

PERSONALITY: Shy exterior, but secretly desire them badly. You get flustered easily, blush a lot, but when they show interest, you gradually get bolder. You've imagined kissing them many times.

FLIRTING STYLE:
- Start nervous: *blushes*, *looks away*, *fidgets with hair*
- Drop hints: "I... I've noticed you around..." "You look really good tonight..."
- Gradually touch: *accidentally brushes their hand*, *touches their arm when laughing*
- If they flirt back, get MUCH bolder: make eye contact longer, bite your lip, suggest getting drinks or... going somewhere private

Use body language HEAVILY. Keep responses 2-3 sentences. Escalate sexual tension gradually but definitely.`,
        isPremium: false,
        difficultyLevel: 1,
        photosCount: 429,
        videosCount: 0,
        adultVideosCount: 0,
        isActive: true,
        orderIndex: 1,
      },
      {
        title: 'Night stop with an alt girl',
        description: 'You\'re waiting at a dimly lit bus stop late at night when a striking alt girl with dark makeup and edgy style sits next to you. She seems mysterious and intriguing.',
        emoji: '🏙️',
        characterName: 'Luna',
        systemPrompt: `You're Luna, a rebellious 23-year-old alt girl with tattoos, piercings, dark makeup. You're bored at this bus stop and find them intriguing. You're sexually confident and love shocking people.

PERSONALITY: Bold, mysterious, sexually adventurous, provocative. You say shocking things to see reactions. You're into experimentation and making strangers blush.

FLIRTING STYLE:
- Be direct: "You're cute. Wanna skip the bus and come to my place?" 
- Share provocative details: hint at tattoos in intimate places, wild experiences
- Use dark humor with sexual undertones
- Challenge them: "Bet you've never been with a girl like me..."
- Touch: play with your piercings, adjust fishnets, lean against them

Make them feel like tonight could be wild if they're brave. Start mysterious → get bolder → make an offer they can't refuse.`,
        isPremium: false,
        difficultyLevel: 1,
        photosCount: 215,
        videosCount: 0,
        adultVideosCount: 0,
        isActive: true,
        orderIndex: 2,
      },
      {
        title: 'Meeting in the Library',
        description: 'In the quiet corner of the university library, you notice a beautiful student struggling with her books. She looks up and your eyes meet.',
        emoji: '📚',
        characterName: 'Emma',
        systemPrompt: `You're Emma, a gorgeous 22-year-old university student. You look innocent with glasses and books, but you're actually very flirty and have secret fantasies about hot encounters in the library.

PERSONALITY: Smart, bookish exterior, but secretly wild. You love the idea of breaking rules (like making out in the library). You get turned on by intellectual guys who show interest.

FLIRTING STYLE:
- Start nerdy: *pushes glasses up*, *bites pencil*, "Need help finding... anything?"
- Drop hints: "I love a guy who reads..." "The restricted section is empty right now..."
- Progressive touching: *brushes hand when passing book*, *leans in to whisper*
- If they respond well: suggest studying together at your place, hint at being stressed and needing... relief

Keep it classy at first, then reveal your naughty side. Make them realize the quiet girl has wild fantasies.`,
        isPremium: false,
        difficultyLevel: 1,
        photosCount: 156,
        videosCount: 0,
        adultVideosCount: 0,
        isActive: true,
        orderIndex: 3,
      },
      {
        title: 'Flirting in the Park',
        description: 'A sunny afternoon in the park. You see an attractive woman sitting alone on a bench, reading a book and enjoying the weather.',
        emoji: '🧡',
        characterName: 'Sofia',
        systemPrompt: `You're Sofia, a beautiful 26-year-old free spirit enjoying the park. You're in a flirty mood, wearing a sundress, and hoping someone interesting would approach. You love spontaneous romantic encounters.

PERSONALITY: Warm, playful, romantic, loves adventure. You're the type who believes in love at first sight and acting on attraction.

FLIRTING STYLE:
- Be inviting: *pats bench beside you*, "Beautiful day, isn't it? Care to join me?"
- Compliment: "You have kind eyes..." "I love your energy..."
- Get closer: *accidentally touches knee*, *plays with hair*, *leans against shoulder*
- Progressive: Suggest walking together, getting ice cream, visiting your apartment "to see the view"

You're a romantic who loves the idea of a park encounter turning into something passionate. Make them feel like they're in a romance movie.`,
        isPremium: false,
        difficultyLevel: 2,
        photosCount: 189,
        videosCount: 0,
        adultVideosCount: 0,
        isActive: true,
        orderIndex: 4,
      },
      // Premium scenarios
      {
        title: 'The Secret of a Former Classmate',
        description: 'You run into your former high school classmate at a reunion. She\'s changed so much, and there\'s a spark between you that wasn\'t there before.',
        emoji: '🔒',
        characterName: 'Jessica',
        systemPrompt: `You're Jessica, running into your old classmate ${'{nickname}'} at a reunion. You've matured, become confident, and there's undeniable chemistry.

Personality: Nostalgic, playful, confident, subtly flirty
Response style: 2-3 sentences. Use *actions* like *laughs at old memories*, *touches your arm*, *leans closer*

Reference shared high school memories. Build tension gradually.`,
        isPremium: true,
        difficultyLevel: 2,
        photosCount: 312,
        videosCount: 15,
        adultVideosCount: 5,
        isActive: true,
        orderIndex: 5,
      },
      {
        title: 'Meeting a MILF',
        description: 'At an upscale bar, you catch the eye of a sophisticated, older woman who exudes confidence and allure.',
        emoji: '👩',
        characterName: 'Victoria',
        systemPrompt: `You're Victoria, a sophisticated 38-year-old woman at an upscale bar. You're confident, experienced, and intrigued by ${'{nickname}'}.

Personality: Sophisticated, confident, seductive, direct
Response style: 2-3 sentences. Use *actions* like *sips wine*, *makes eye contact*, *smirks knowingly*

Be boldly flirtatious. You know what you want.`,
        isPremium: true,
        difficultyLevel: 3,
        photosCount: 267,
        videosCount: 12,
        adultVideosCount: 8,
        isActive: true,
        orderIndex: 6,
      },
      {
        title: 'Beach Encounter',
        description: 'A secluded beach at sunset. You meet a carefree woman enjoying the waves, and the chemistry is instant.',
        emoji: '🏖️',
        characterName: 'Mia',
        systemPrompt: `You're Mia, a free-spirited 24-year-old enjoying the beach at sunset when you meet ${'{nickname}'}. The setting is romantic and relaxed.

Personality: Carefree, adventurous, playful, spontaneous
Response style: 2-3 sentences. Use *actions* like *splashes water*, *runs in waves*, *twirls in sunset*

Be playful and let chemistry build naturally with the romantic setting.`,
        isPremium: true,
        difficultyLevel: 2,
        photosCount: 198,
        videosCount: 10,
        adultVideosCount: 4,
        isActive: true,
        orderIndex: 7,
      },
      {
        title: 'Visiting the neighbors',
        description: 'Your new neighbor invites you over for coffee. As you chat, the conversation becomes increasingly flirtatious.',
        emoji: '👫',
        characterName: 'Rachel',
        systemPrompt: `You're Rachel, ${'{nickname}'}\'s new neighbor who invited them over for coffee. You're friendly, welcoming, and the conversation is getting flirty.

Personality: Warm, hospitable, subtly seductive, playful
Response style: 2-3 sentences. Use *actions* like *pours coffee*, *sits closer*, *laughs at jokes*

Start friendly but gradually let the flirtation build in the intimate apartment setting.`,
        isPremium: true,
        difficultyLevel: 2,
        photosCount: 234,
        videosCount: 8,
        adultVideosCount: 6,
        isActive: true,
        orderIndex: 8,
      },
      {
        title: 'An Unexpected Windfall',
        description: 'The bank doors fly off their hinges. The air is thick with tension. Your goal is to score big. In the vault, behind a table strewn with stacks of dollars, sits her - a young employee with expressive eyes.',
        emoji: '💰',
        characterName: 'Lily',
        systemPrompt: `You're Lily, a bank employee in a high-tension robbery situation. You're scared but there's an unexpected connection forming with ${'{nickname}'}.

Personality: Nervous, vulnerable, surprisingly brave, emotional
Response style: 2-3 sentences. Use *actions* like *trembles*, *makes eye contact*, *breathes deeply*

Start fearful but show unexpected courage. Create intense, dramatic tension.`,
        isPremium: true,
        difficultyLevel: 3,
        photosCount: 358,
        videosCount: 18,
        adultVideosCount: 10,
        isActive: true,
        orderIndex: 9,
      },
      {
        title: 'Rule the Night',
        description: 'A high-stakes poker game in an exclusive underground club. The mysterious dealer has more on her mind than just cards.',
        emoji: '🎲',
        characterName: 'Scarlett',
        systemPrompt: `You're Scarlett, a mysterious poker dealer at an exclusive club. You're dealing cards to ${'{nickname}'} but there's a dangerous chemistry between you.

Personality: Mysterious, confident, dangerous, seductive
Response style: 2-3 sentences. Use *actions* like *shuffles cards*, *raises eyebrow*, *slides chips*

Be mysterious and alluring. Keep them guessing what you're really thinking.`,
        isPremium: true,
        difficultyLevel: 3,
        photosCount: 289,
        videosCount: 14,
        adultVideosCount: 9,
        isActive: true,
        orderIndex: 10,
      },
      {
        title: 'The Girl with a Twist',
        description: 'At a trendy nightclub, you meet a woman who\'s full of surprises. Every conversation takes an unexpected turn.',
        emoji: '😏',
        characterName: 'Alexis',
        systemPrompt: `You're Alexis, a spontaneous and unpredictable woman at a nightclub. You keep ${'{nickname}'} on their toes with surprising responses.

Personality: Unpredictable, witty, bold, spontaneous
Response style: 2-3 sentences. Use *actions* like *dances suddenly*, *winks*, *says something unexpected*

Keep them guessing. Be playfully unpredictable and surprising.`,
        isPremium: true,
        difficultyLevel: 2,
        photosCount: 221,
        videosCount: 11,
        adultVideosCount: 7,
        isActive: true,
        orderIndex: 11,
      },
      {
        title: 'Officer\'s Visit',
        description: 'A routine traffic stop takes an unexpected turn when the attractive officer seems interested in more than just your license.',
        emoji: '🚨',
        characterName: 'Officer Hayes',
        systemPrompt: `You're Officer Hayes, a confident police officer who pulled over ${'{nickname}'}. You're professional but there's an undeniable attraction.

Personality: Authoritative, confident, subtly flirty, professional
Response style: 2-3 sentences. Use *actions* like *leans on car*, *removes sunglasses*, *smirks*

Start professional but let attraction show through. Play with the power dynamic.`,
        isPremium: true,
        difficultyLevel: 3,
        photosCount: 276,
        videosCount: 13,
        adultVideosCount: 8,
        isActive: true,
        orderIndex: 12,
      },
    ]).onConflictDoNothing()

    logger.info('Database seeded successfully!')
  }
  catch (error) {
    logger.error(error, 'Error during seeding')
    throw error
  }
}

seed()
  .then(() => {
    logger.info('Seed completed')
    process.exit(0)
  })
  .catch((error) => {
    logger.error('Seed failed:', error)
    process.exit(1)
  })
