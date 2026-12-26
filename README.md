# NIAZI X MD

WhatsApp multi-device bot with a phone-number pairing panel.

## Local setup
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set your owner number.
4. Run `npm start`.
5. Open `http://localhost:3000`.

## Pair WhatsApp
Enter your WhatsApp number with country code (digits only). In WhatsApp open **Linked devices → Link a device → Link with phone number**, then enter the displayed code.

## Hosting
Deploy as a persistent Node.js service (Railway or another host that supports long-running processes) with start command `npm start`. Configure the variables from `.env.example`. The `session/` directory must persist between restarts; attach a persistent volume at `/app/session` if supported by your host.

Vercel serverless functions are not suitable for keeping the Baileys WhatsApp connection alive continuously. The Vercel project can host a separate web panel, but the WhatsApp engine must run on a persistent Node host.

## Commands
General: `.menu`, `.ping`, `.alive`, `.owner`, `.about`, `.runtime`, `.date`, `.time`, `.jid`, `.repo`, `.support`, `.quote`, `.groupinfo`, `.admins`, `.link`

Group admin (bot must be admin): `.tagall`, `.hidetag`, `.add`, `.kick`, `.promote`, `.demote`, `.mute`, `.unmute`, `.lock`, `.unlock`, `.revoke`

## Security
Never share pairing codes or session files. Keep `.env` and `session/` private. Do not commit them to GitHub.
