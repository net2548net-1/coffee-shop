import { serve } from '@hono/node-server'
import { app } from './app.ts'

const port = 8081

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
