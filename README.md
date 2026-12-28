# repostry

Organize and visualize repositories better.

This is a [Next.js](https://nextjs.org) app using the App Router, TypeScript, Tailwind CSS, and ESLint. Sign in with GitHub to list the public and private repositories you own.

## Getting started

Install dependencies:

```bash
npm install
```

### GitHub OAuth App

1. Open [GitHub Developer Settings](https://github.com/settings/developers) and create a new OAuth App.
2. Set the homepage URL to `http://localhost:3000`.
3. Set the authorization callback URL to `http://localhost:3000/api/auth/callback/github`.
4. Copy the Client ID and generate a Client Secret.

GitHub OAuth Apps need the `repo` scope to list private repositories. That scope is requested at sign-in. This app only reads repository metadata.

### Environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
```

Generate a secret with:

```bash
openssl rand -base64 32
```

On Windows PowerShell you can also use:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with GitHub.

## Scripts

- `npm run dev` — start the development server
- `npm run build` — create a production build
- `npm start` — serve the production build
- `npm run lint` — run ESLint
