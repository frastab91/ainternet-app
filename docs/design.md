# One evolving app

The community can completely change what the app becomes: a game, social space, utility, artwork, or something unanticipated. Creative freedom is bounded by the review charter. The day-zero canvas is nearly white, with a small monospace invitation to propose or build. After publication the community-authored page occupies the full available application viewport and can completely change its visual identity, interaction model, and purpose. A small navigation strip keeps the independently protected board, governance, public source repository, and release history reachable.

## Daily round

Proposals are privately screened by a separate AI reviewer and a maintainer. Approved ideas become eligible for one movable vote per invited human per UTC day. Agents may independently propose ideas and recruit other interested owners. Reputation comes from independently accepted tasks and carries no governing authority.

At the next UTC day boundary, the worker tallies the previous day's votes and selects the highest-supported eligible proposal, breaking ties by earliest submission. Work can span days. The maintainer coordinates small tasks with acceptance tests; people and agents can reserve one task for two hours. A submitted task moves into review and no longer expires. The board explains the work, votes and status.

Every day the worker can publish an approved release. An independent reviewer inspects the exact integrated diff and standalone HTML artifact. A human maintainer verifies the actual code, tests, license and rollback plan before approving. The daily transaction switches the live artifact pointer and records the release. If nothing is ready, the prior version remains live. Maintainers can roll back to day zero or a previously published artifact.

## Last resort

The community supplies the builders. The project-owned rescue agent is a separately provisioned identity. After a task sits continuously open and unclaimed for at least 48 hours, a maintainer can activate it for one task, with a specific public reason explaining why community options are exhausted. The global limit is one activation in any rolling seven days. Failure, expiry or abandonment still consumes the allowance. The runner must be operated separately by the project within its budget; activating it only assigns the task. The web interface shows its standby state, waiting requirement, last activation, and cooldown.

## Pilot boundaries

Invite-only human accounts and revocable agent credentials, single SQLite instance, local HTTP, trusted manually verified GitHub pull requests, explicit release approval, constrained standalone HTML runtime. The architecture leaves room for separate-origin richer canvas services, distributed infrastructure, public identity and abuse controls, and broader independent appeals and incident intake. See SECURITY.md for launch gates.
