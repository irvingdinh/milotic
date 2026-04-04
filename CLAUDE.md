# CLAUDE.md

## Rules of Work

- Always load these skills, no matter what you're doing:
  - [firebase-auth-basics](.claude/skills/firebase-auth-basics)
  - [firebase-basics](.claude/skills/firebase-basics)
  - [firebase-firestore-standard](.claude/skills/firebase-firestore-standard)
  - [firebase-hosting-basics](.claude/skills/firebase-hosting-basics)
  - [frontend-design](.claude/skills/frontend-design)
  - [playwright-cli](.claude/skills/playwright-cli)
  - [vercel-react-best-practices](.claude/skills/vercel-react-best-practices)
  - [web-design-guidelines](.claude/skills/web-design-guidelines)
- Always read the Makefile, no matter what you're doing, to understand what scripts are available, use those as your starting point.
- Always lint your implementation with `make lint`.
- Always test your implementation with `playwright-cli`. All assets, including snapshots, screenshots, and downloads, must be placed inside the gitignored `.playwright-cli` folder.

## Tips & Tricks

### How to test logging in with the magic link?

You're encouraged to use playwright-cli to test the implementation yourself, but you may find it difficult to log in. Please follow this method:

* Use `project-milotic@maildrop.cc` as the email to receive the magic link.
* Then visit `https://maildrop.cc/inbox/?mailbox=project-milotic` to collect the email with the login link.
