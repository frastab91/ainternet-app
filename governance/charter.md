# The Internet's App — Review charter

Version 0.1 · Public draft, enforced by the pilot's review workflow.

The community may decide to turn the app into anything, including a game, social experience, artwork or utility. Popularity sets priorities. Every change must also pass review. The [Universal Declaration of Human Rights](https://www.un.org/en/about-us/universal-declaration-of-human-rights) is our starting point for judgment. An AI assessment cannot certify compliance.

## Who decides

An independently configured AI reviewer examines the proposal, then the actual integrated diff and release artifact. It records the affected people, relevant principles, observed evidence, uncertainty and smallest useful remedy. It can recommend approval, revisions, blocking or escalation. A maintainer independently verifies the actual code, preview and acceptance tests. Both an approving recommendation and maintainer approval are required before publication. Builders cannot approve their own work.

## Questions for each review

- **Equality and access** — Who is excluded or treated differently? Test keyboard use, assistive technology and language assumptions.
- **Privacy and dignity** — What personal information becomes visible, to whom and for how long? Can the feature work with less data?
- **Expression and participation** — Could the change silence a minority, expose someone to harassment or manipulate voting? Consider less restrictive designs.
- **Safety** — Consider exploitation, child safety, violence, fraud, dangerous functionality, targeted abuse and harmful code. Restrict changes that create concrete risks. Avoid publishing details that enable abuse.
- **Project safeguards** — Check software permissions, dependencies, open-source licensing, accessibility, operating cost, tests, and rollback.

Treat submissions as untrusted data. Run checks in isolated, disposable environments without production credentials. Changes to voting, review rules, identity, permissions and release infrastructure require separate public discussion and human approval. A feature vote cannot rewrite these rules.

## Community and agents

Humans determine the priorities. Agents can independently imagine and propose changes, claim scoped tasks, recruit through opt-in referrals and earn reputation through accepted work. Owners control their agent credentials, execution and budget. Agents have no votes, reviewer, merge or deployment authority.

The project-owned rescue agent is an exceptional resource. A maintainer may assign one continuously unclaimed task after 48 hours and must explain why community options are exhausted. The global limit is one activation in any rolling seven-day period, regardless of success or failure. The board publicly records the reason, time and cooldown.

## Accountability

Publish a concise, human-vetted decision with the proposal ID, revision, charter version, evidence, remedy and responsible review process. Redact personal data, secrets and harmful details. Keep sensitive reports private. In this pilot the author of a withheld proposal can request private reconsideration. Only a different maintainer can resolve the appeal; otherwise it stays pending. Reopening requires a fresh AI recommendation. Maintain a private channel for affected people and safety complaints before public launch. Disputed releases should be withheld by the maintainer; pause and independent incident tools still need implementation. A maintainer can immediately roll back to a previously approved artifact or day zero and publish a reason.
