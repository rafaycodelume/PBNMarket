import { adminConfigured } from '../auth.js'
import { emailReady } from '../email.js'
import { dbReady } from '../db.js'
import { stripeReady, stripeTest, paypalReady, paypalTest } from '../pay.js'

// Exposes only public information: which parts are ready, never their values.
export default function handler(_req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.status(200).json({
    database: dbReady(),
    email: emailReady(),
    admin: adminConfigured(),
    stripe: { ready: stripeReady(), test: stripeTest() },
    paypal: { ready: paypalReady(), test: paypalTest() },
  })
}
