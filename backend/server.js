import 'dotenv/config'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import admin from './src/server/handlers/admin.js'
import config from './src/server/handlers/config.js'
import stripe from './src/server/handlers/stripe.js'
import paypal from './src/server/handlers/paypal.js'
import webhook from './src/server/handlers/webhook.js'

const app = express()
const root = path.dirname(fileURLToPath(import.meta.url))
app.use(express.json({ limit: '1mb' }))
app.get('/api/config', config)
app.all('/api/admin', admin)
app.all('/api/stripe', stripe)
app.all('/api/paypal', paypal)
app.all('/api/webhook', webhook)

const frontend = path.resolve(root, '../frontend/out')
app.use(express.static(frontend, { extensions: ['html'] }))
app.use((req, res) => res.status(404).sendFile(path.join(frontend, '404.html')))
app.listen(process.env.PORT || 5000, () => console.log('PBN Market backend listening on port ' + (process.env.PORT || 5000)))
