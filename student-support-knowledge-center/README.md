# Student Support Knowledge Center

A private, single-user web app for organizing public institutional reference links and personal research notes. It is an independent reference tool, not an official BYU, BYU-Pathway, Ensign College, BYU-Idaho, or CES website.

## Included in this starter

- Professional university-style responsive dashboard
- Search across resource titles, descriptions, institutions, categories, and tags
- Institution and topic filters
- Favorites (stored in this browser)
- Issue Finder (keyword matching only; not an AI policy decision tool)
- Add and delete user-added resources
- Server-side Basic Authentication for the whole app
- Seed library of official resources, with a last-verified date
- JSON data file for easy backup/export

## Run locally

Requirements: Node.js 20+

```bash
npm install
```

Set credentials before starting.

macOS/Linux:
```bash
export APP_USERNAME="your-private-username"
export APP_PASSWORD="use-a-long-random-password-at-least-16-characters"
npm start
```

Windows PowerShell:
```powershell
$env:APP_USERNAME="your-private-username"
$env:APP_PASSWORD="use-a-long-random-password-at-least-16-characters"
npm start
```

Open `http://localhost:3000`. Your browser will request the username and password.

## Deploy privately

1. Create a new Node.js project in your chosen hosting platform and upload this project.
2. Set the start command to `npm start`.
3. Add environment secrets:
   - `APP_USERNAME`: a private username you choose.
   - `APP_PASSWORD`: a long, unique password (at least 16 characters).
   - `NODE_ENV`: `production`.
4. Deploy only behind HTTPS. Do not publish an unauthenticated static copy of the `public` folder.
5. Test in a private/incognito browser window: unauthenticated visitors must receive a login prompt.
6. Keep the app single-user. If you later invite coworkers, replace the single shared credential with individual accounts, roles, and an audited database.

The app uses HTTP Basic Authentication. Always use HTTPS when hosted; never send credentials over plain HTTP. For a stronger production deployment, use the hosting provider's private-app controls or an identity-aware access gateway (for example, Cloudflare Access) in addition to application authentication. The included JSON file is a starter datastore, not a high-availability database. Back it up regularly.

## Data storage and backup

- Starter reference data: `public/resources.json`
- User-added records after first save: `data/resources.json`
- Favorites: browser local storage for the browser/device used

Download or back up `data/resources.json` periodically. Some ephemeral hosting environments may reset local files on redeploy; use persistent storage or a database for long-term use.

## Accuracy and policy safeguards

- The starter resources are links to official institutional or government sources where possible.
- The `verified` field records when the link was checked for this starter. It does not mean every policy sentence has been independently interpreted or approved.
- Always check the student's institution, credential, catalog year, and current source.
- Never enter student names, ID numbers, grades, transcripts, case records, or other confidential student information in this starter.
- Do not treat keyword search results as a policy determination.
- Check institutional approval and applicable workplace policies before storing internal, non-public procedures.

## Suggested next development steps

1. Replace JSON storage with a persistent database.
2. Add individual sign-in, multi-factor authentication, and access logs if the app is ever shared.
3. Add structured policy summaries with source citations and effective dates.
4. Add version history and a review/expiration queue for links.
5. Add approved internal templates for emails, case notes, and escalation workflows.
6. Add an AI assistant only after a curated, permission-appropriate source library is established.
