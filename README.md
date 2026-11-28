# ForwardAri Website

Canonical source for https://forwardari.com.

## Structure

- `index.html` — approved website
- `worker/index.js` — site server and contact-form endpoint
- `scripts/build.sh` — creates the deployable `dist/` output
- `.openai/hosting.json` — ChatGPT Sites project metadata

## Runtime configuration

Secrets are not stored in GitHub. Configure these values only in the hosting environment:

- `RESEND_API_KEY` — secret
- `CONTACT_TO` — `ari@forwardari.com`
- `CONTACT_FROM` — `ForwardAri contact <form@forwardari.com>`

Generated output, local environment files, and provider secret files are excluded by `.gitignore`.
