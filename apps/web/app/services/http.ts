import type { Gateway } from './contract'
export function httpAdapter(): Gateway {
  throw createError({
    statusCode: 503,
    statusMessage: 'Spring Boot integration unavailable. Set data mode to mock.',
  })
}
