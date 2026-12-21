# Private recovery

Keep private releases and source private. Never attach the vault to a public game repository, CI artifact, website or Netlify build. Use only the approved project runtime for distribution. Authenticate with GitHub CLI outside the checkout. Never copy its configuration, session cookies, OAuth grants, signed asset URLs or provider credentials into artifacts.

Review new paths and Git history for tokens, local state and third-party terms before uploading. Inspect nested archives as well as source files. Redact sensitive references and retain a local exclusion record. Proprietary or gated dependencies require a permitted retrieval method. Do not execute arbitrary scripts from an archive. Verify SHA-256 values against a trusted commit and inspect install hooks. Restore only under a fresh root. Treat any unexpected digest, redirect, credential request or permission escalation as a stop condition.
