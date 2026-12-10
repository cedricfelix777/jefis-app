import { getRequestConfig } from 'next-intl/server'

export default getRequestConfig(async () => {
  // DEMO ONLY: hardcoded for static export, no headers()/cookies()
  return {
    locale: 'en',
    messages: (await import('../messages/en.json')).default
  }
})
