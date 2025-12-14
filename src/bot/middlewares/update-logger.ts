import type { Context } from '#root/bot/context.js'
import type { Middleware } from 'grammy'
import { performance } from 'node:perf_hooks'
import { getUpdateInfo } from '#root/bot/helpers/logging.js'

/* 
For EVERY Telegram update:
Logs incoming update
Logs every Telegram API call
Measures processing time
Logs when processing finishes
All without touching  business logic.
*/

export function updateLogger(): Middleware<Context> {
  return async (ctx, next) => {
    // Intercept ALL Telegram API calls
    ctx.api.config.use((previous, method, payload, signal) => {
      ctx.logger.debug({
        msg: 'Bot API call',
        method,
        payload,
      })

      return previous(method, payload, signal)
    })
    // Log incoming update
    ctx.logger.debug({
      msg: 'Update received',
      update: getUpdateInfo(ctx),
    })

    const startTime = performance.now()
    try {
      await next()
    }
    finally {
      const endTime = performance.now()
      ctx.logger.debug({
        msg: 'Update processed',
        elapsed: endTime - startTime,
      })
    }
  }
}
