# 3kVIP

Private owner access screen with a public decoy login, hidden owner gateway, Firebase Google authentication, and a local combination passcode fallback.

## Access model

- Public screen: any text typed into the fake login starts a 20-second countdown and ends in a Rick Astley video redirect experience.
- Owner screen: press `J` five times after load to reveal the real owner modal.
- Google owner auth: requires Firebase config in environment variables and allows only `Mr.jwswain@gmail.com`.
- Local owner passcode: set the rolling lock to `333`.

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

Firebase browser config belongs in `.env`. Do not commit `.env`.
