# Playwright Login Automation

## Problem

Firebase magic link sign-in fails from Playwright because the `sendSignInLinkToEmail` call returns 400. Google OAuth requires popup interaction which headless browsers can't handle.

## Solution: Firebase Admin Custom Token

Use the Firebase Admin SDK (available in the API container) to generate a custom auth token, then sign in via the Firebase Client SDK in the browser.

### Step 1: Generate custom token on the VM

```bash
ssh ubuntu@100.70.30.35 "docker exec milotic-api-1 node -e \"
const admin = require('firebase-admin');
const sa = JSON.parse(Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT, 'base64').toString());
admin.initializeApp({ credential: admin.credential.cert(sa) });
admin.auth().createCustomToken('test-playwright-user', { email: 'project-milotic@maildrop.cc' }).then(t => console.log(t)).catch(e => console.error(e.message));
\""
```

This outputs a JWT custom token (valid for 1 hour).

### Step 2: Sign in via Playwright

```bash
playwright-cli open https://irv.sh

playwright-cli run-code "async page => {
  const result = await page.evaluate(async (token) => {
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js');
    const { getAuth, signInWithCustomToken } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js');
    const app = initializeApp({
      apiKey: 'AIzaSyAuEB4w2o-MwgH5KonfLjqB_OLmphXwo9c',
      authDomain: 'project-milotic.firebaseapp.com',
      projectId: 'project-milotic',
    }, 'test-login');
    const auth = getAuth(app);
    const cred = await signInWithCustomToken(auth, token);
    const idToken = await cred.user.getIdToken();
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    return { status: res.status, data: await res.json() };
  }, '<CUSTOM_TOKEN>');
  console.log('Login result:', JSON.stringify(result));
}"
```

### Step 3: Save and reuse auth state

```bash
# Save after login
playwright-cli state-save .playwright-cli/auth-state.json

# Reuse in future sessions
playwright-cli open https://irv.sh
playwright-cli state-load .playwright-cli/auth-state.json
playwright-cli reload
```

## Notes

- Custom tokens expire in 1 hour, but the resulting access/refresh tokens last much longer
- The test user ID is `test-playwright-user` with email `project-milotic@maildrop.cc`
- Auth state file (`.playwright-cli/auth-state.json`) is gitignored
- The access token cookie expires in 15 minutes; the refresh token auto-renews it
