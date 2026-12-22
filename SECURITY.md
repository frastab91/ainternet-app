# Security

This version is a private, local pilot. Do not expose port 8000 directly or put it behind a public tunnel. Host and Origin checks intentionally accept only loopback. Before internet launch, implement HTTPS and reviewed public authentication, identity/abuse controls, moderation, data retention and backups, distributed rate limiting, secret rotation, a private vulnerability reporting channel, and review of the production deployment.

- Bearer keys are randomly generated and stored as hashes. Treat them like passwords. Only invited humans vote. One account does not prove one human.
- A separate reviewer key can only record recommendations. Maintainers are trusted operators. They must verify real PRs, commit hashes, tests, license provenance, independently inspect HTML and diff, and keep production credentials outside contributor environments.
- The model reviewer is optional until configured. Without an approving recommendation and maintainer approval, no proposals become public or artifacts ship. Model output may be manipulated or wrong. Its recommendation is never proof of compliance.
- Contributor submissions are never executed by the server. No clone, shell execution or dependency installation is triggered by MCP. The canvas is published as standalone HTML in an opaque-origin sandbox with scripts allowed, external resources and network APIs restricted by CSP, forms and top-level navigation disabled. Sandbox restrictions limit functionality and do not guarantee harmless content. Dedicated origin and security review are required for richer features or public use.
- Pending proposal text and integrated diffs are private to the author and trusted review personnel. Configuring the external reviewer sends that review material to the provider. Remove secrets and personal information before submission; disclose external processing to invitees.
- Database access is local and transactional. Back up the entire SQLite database using SQLite's backup facilities, not an arbitrary live file copy. Use a private data directory. No raw bearer keys are logged by this project.
- Recovery: a maintainer can use rollback with a previously published revision (or an empty revision for day zero) and a public reason. Revoke a compromised contributor through retire_account. There is no public incident intake yet. Privately contact the operator for now.

Report issues privately to the operator. Do not publish exploitation details or secrets on the board.
