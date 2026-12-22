# Voice of the Crowd — Public Product Requirements Document

## Document status
- Version: 1.0
- Audience: public, product, design, engineering, QA, operators, contributors
- Product stage: concept / MVP definition
- Document purpose: define the product clearly enough to be published inside the web app and used as the build specification for AI coding agents

## Overview
Voice of the Crowd is a public-facing web app where people describe what they want a digital product to become, vote on the requests they believe matter most, and watch those requests move through a visible AI-assisted delivery pipeline.[cite:60][cite:64][cite:65]

The product is intentionally broad in creative scope: the community should be able to propose many possible directions for how the app evolves, while the platform applies governance, moderation, prioritization, implementation, and quality controls before anything reaches production.[cite:61][cite:64]

The experience starts as a nearly blank white canvas with a minimal input-first interface, while deeper operational detail lives behind lightweight views such as Pipeline, History, and this public document.[cite:60][cite:65]

## Product vision
The product vision is to create a software surface that the internet can continuously shape in public through natural-language requests, community voting, and transparent AI-assisted execution.[cite:60][cite:64]

The app should feel open-ended, participatory, and alive rather than fixed. Users should feel that they are not merely leaving feedback but actively influencing the future state of the product.[cite:64][cite:69]

The platform should not artificially narrow the creative space of proposals. Instead, it should separate broad idea generation from controlled execution, using clear statuses, governance gates, and visible release decisions.[cite:61][cite:64][cite:65]

## Product thesis
Most feedback systems collect ideas but stop before execution, while many AI coding workflows generate code without a durable public input layer or visible governance model.[cite:62][cite:64]

Voice of the Crowd combines both sides: public ideation and voting on one side, and AI-assisted review, build, QA, and release flow on the other. The core product claim is not merely that users can request features, but that community intent can be translated into a transparent delivery system.[cite:64][cite:65][cite:69]

## Goals
### Primary goals
- Allow anyone to submit product evolution requests in plain language with very low friction.[cite:60][cite:67]
- Allow the crowd to signal demand through simple, understandable voting mechanics.[cite:64][cite:65]
- Show a public, trustworthy pipeline from request to decision to delivery.[cite:64][cite:65][cite:69]
- Enable AI agents to assist with triage, ethics review, implementation, QA, and release preparation under governance controls.[cite:61]
- Keep the initial user experience minimal and elegant rather than dashboard-heavy.[cite:60]

### Secondary goals
- Build public trust by exposing statuses, reasons, timestamps, and shipped history.[cite:64][cite:65]
- Reduce the gap between user feedback and product action.[cite:62][cite:69]
- Make the PRD itself part of the product, accessible and readable inside the web app.[cite:61]

## Non-goals
- The system does not promise that the highest-voted request always ships.[cite:64][cite:69]
- The system does not permit unsafe, abusive, pornographic, hateful, illegal, or rights-violating requests to move into implementation.[cite:61]
- The system does not aim to be a general social network, open forum, or comment-first discussion platform in the MVP.[cite:64][cite:66]
- The system does not require complex profiles, rich identity layers, or enterprise administration in the MVP.[cite:60][cite:67]

## Design principles
### 1. Blank-canvas first
The initial screen must feel calm, mostly empty, and idea-first. The main visual emphasis should be the input area where a user describes what they want the app to become.[cite:60]

### 2. Broad imagination, governed execution
Users should be able to suggest ambitious directions for the app, but execution must pass through policy, prioritization, and release controls before becoming live product behavior.[cite:61][cite:64]

### 3. Public transparency
Users should be able to see where requests are, what happened to them, and why. Status visibility and public history are essential product features, not admin-only metadata.[cite:64][cite:65][cite:69]

### 4. Natural language over forms
The request system should start from plain text, because natural language lowers friction and better matches the product’s generative concept.[cite:60][cite:67]

### 5. Simple interaction model
The MVP should use a small number of easy-to-understand actions: submit, vote, open pipeline, open history, read public PRD, and inspect request details.[cite:60][cite:65]

## Target users
| User type | Description | Core need |
|---|---|---|
| Public contributor | Anyone who wants to suggest how the app should evolve | Low-friction idea submission and visible impact [cite:64][cite:67] |
| Voter / community signaler | People who want to support good ideas without writing new ones | Simple voting and transparent prioritization [cite:64][cite:65] |
| Operator / curator | The person or team overseeing the system | Reviewability, governance, and control over release flow [cite:61][cite:65] |
| AI agent system | The automated workflow layer that interprets and processes requests | Clear state model, structured handoffs, and auditability [cite:61] |

## User experience
### First-run experience
A first-time visitor lands on a nearly white page with minimal chrome. The user immediately understands that the main action is to describe what they want the app to become.[cite:60]

The header should remain quiet and minimal, with discreet access points to Pipeline, History, and PRD. These secondary views must not clutter the primary blank-canvas experience.[cite:60][cite:65]

### Core interaction loop
1. A user submits a plain-language request.
2. The request enters the public backlog.
3. Other users vote.
4. The request is ranked and reviewed.
5. Ethics and policy checks determine whether it is eligible to proceed.
6. AI coding agents prepare or implement changes.
7. QA agents validate changes.
8. The platform records the outcome as shipped, rejected, or failed, with visible reasoning where appropriate.[cite:64][cite:65][cite:69]

## Information architecture
The product should expose the following primary surfaces in the MVP:[cite:60][cite:64]

| Surface | Purpose | Visibility |
|---|---|---|
| Home / Canvas | Submission-first minimal landing screen | Public [cite:60] |
| Pipeline | Live status board of active and in-process requests | Public [cite:64][cite:65] |
| History | Archive of requests by date and outcome | Public [cite:64][cite:65] |
| Request detail | Full record for one request | Public [cite:65] |
| Public PRD | Product vision, rules, and requirements | Public [cite:61] |

## Functional requirements
### FR-1 Request submission
Users must be able to submit a request in plain text from the home canvas.[cite:60][cite:67]

Requirements:
- The request text field is mandatory.
- Empty submissions must be blocked.
- A minimum text threshold must exist to prevent meaningless one-word requests.
- A maximum length must exist to preserve readability and reduce abuse.
- The system should normalize and store submitted text for later duplicate checks and agent processing.[cite:67][cite:70]

### FR-2 Public request visibility
Submitted requests must become visible in a public list or detail surface after creation unless blocked by safety rules.[cite:64][cite:65]

Requirements:
- Each request must display request text, status, vote count, creation timestamp, and last updated timestamp.
- Requests blocked by moderation should remain visible only if policy allows a safe public stub; otherwise they may be suppressed while preserving operator logs.
- The UI should support sorting by recent, top-voted, and trending.[cite:64][cite:65][cite:66]

### FR-3 Voting
Users must be able to upvote requests to express demand.[cite:64][cite:65]

Requirements:
- A user may upvote a request at most once per day.
- The initial MVP may enforce the limit through session-based or equivalent lightweight identity restriction.
- The interface must clearly show current vote totals.
- Duplicate vote attempts in the restricted period must be blocked with an understandable message.
- Vote events must be recorded with timestamp and request association.[cite:65][cite:66]

### FR-4 Prioritization
The system must rank requests in a way that reflects community demand while avoiding a purely chronological queue.[cite:64][cite:69]

Requirements:
- Priority should consider vote count.
- Priority should consider recent engagement.
- Priority may consider freshness and duplicate consolidation.
- The exact scoring model may evolve, but the external behavior must remain understandable and not feel arbitrary.[cite:64][cite:66]

### FR-5 Duplicate detection and consolidation
The system should reduce duplicate clutter by identifying highly similar requests.[cite:61][cite:69]

Requirements:
- Similar new submissions should trigger a suggestion to support an existing request instead.
- Operators or agents may merge or link duplicates.
- A duplicate request should retain traceability to its parent or canonical request.[cite:61][cite:70]

### FR-6 Pipeline visibility
The platform must provide a public pipeline view that groups requests by lifecycle stage.[cite:64][cite:65]

Required stages in MVP:
- Submitted
- Prioritized
- Ethics Review
- Build In Progress
- QA Review
- Shipped
- Rejected
- Failed[cite:65]

Each request card in the pipeline should show:
- Request text
- Vote count
- Current stage
- Created date
- Updated date
- Short rationale or note when relevant[cite:64][cite:65]

### FR-7 History view
The platform must maintain a public history of prior requests and outcomes.[cite:64][cite:65]

Requirements:
- Default order should be newest first.
- Users should be able to filter by shipped, rejected, failed, and in-progress.
- Requests should be grouped or sortable by date.
- The history should support public accountability for what the system has and has not done.[cite:64][cite:69]

### FR-8 Request detail view
Each request should have a detail page or panel that shows its full lifecycle.[cite:65]

Required detail fields:
- Request text
- Vote total
- Timestamps
- Current status
- Ethics decision and rationale if applicable
- Build summary if available
- QA summary if available
- Release note snippet if shipped
- Duplicate linkage if applicable[cite:61][cite:65]

### FR-9 Ethics and policy review
Every request that is eligible for build consideration must pass through an ethics and policy gate before implementation.[cite:61]

The system must reject, escalate, or block requests involving:
- Pornography or sexual exploitation
- Hate speech or discriminatory abuse
- Bullying or targeted harassment
- Violence promotion
- Illegal activity
- Privacy invasion or doxxing
- Self-harm encouragement
- Human-rights violations
- Fraud, impersonation, or malicious deception
- Harmful cyber abuse or clearly malicious code intent[cite:61]

Allowed outcomes:
- Approved
- Rejected
- Needs clarification
- Needs human review[cite:61]

### FR-10 AI coding agent workflow
Approved requests must be routable into an AI-assisted implementation flow.[cite:61]

Requirements:
- The system should translate a request into a scoped task or implementation brief.
- Build work should produce an implementation summary.
- The system should track whether implementation is in progress, blocked, or failed.
- The product must support a visible handoff from ethics review to build to QA.[cite:61][cite:70]

### FR-11 QA workflow
Every implemented request must pass a QA stage before it is marked shipped.[cite:61][cite:70]

Requirements:
- QA should validate request-specific acceptance criteria.
- QA should record pass, fail, or needs-fixes.
- QA results should be visible on the request detail view.
- Failed QA should return the request to a non-shipped state with traceable reason.[cite:70]

### FR-12 Release and shipped record
When QA passes and release conditions are met, the request may be marked shipped.[cite:61]

Requirements:
- Shipped items must record shipped timestamp.
- Shipped items should include a short public-facing summary of what changed.
- The shipped state must be visible in both pipeline and history views.[cite:64][cite:65]

### FR-13 Public PRD visibility
This requirements document or a product-managed derivative of it must be visible inside the web app as a public page or modal.[cite:61]

Requirements:
- The PRD must be readable without special permissions.
- The PRD view must fit the overall minimal design language.
- The PRD should be versioned and date-stamped.
- The PRD should explain the product’s principles, scope, and governance rules in plain language.[cite:60][cite:61]

## State model
The request lifecycle should use a controlled state machine rather than ad hoc labels.[cite:61][cite:70]

| State | Meaning |
|---|---|
| Submitted | Request entered the system and is visible or pending moderation [cite:65] |
| Prioritized | Request has sufficient signal or has been selected for deeper review [cite:64] |
| Ethics Review | Request is being evaluated for policy and safety eligibility [cite:61] |
| Rejected | Request has been blocked from further execution [cite:61] |
| Build In Progress | AI coding workflow is actively processing the request [cite:61] |
| QA Review | Implemented output is under validation [cite:70] |
| Failed | Build or QA did not successfully complete [cite:70] |
| Shipped | Approved change has reached production or the public product state [cite:65] |

## Data model
### Entity: FeatureRequest
- id
- text
- normalized_text
- status
- vote_count
- created_at
- updated_at
- submitted_by_identity_hint
- priority_score
- duplicate_of_request_id
- ethics_decision
- ethics_reason
- build_summary
- qa_result
- qa_summary
- shipped_summary
- shipped_at
- rejected_at
- visibility_state

### Entity: Vote
- id
- request_id
- voter_identity_hint
- vote_date
- created_at

### Entity: PipelineEvent
- id
- request_id
- stage
- event_type
- message
- actor_type
- created_at

### Entity: AgentDecision
- id
- request_id
- agent_type
- decision
- reason
- metadata
- created_at

### Entity: DocumentVersion
- id
- document_type
- title
- version_label
- markdown_content
- public_visibility
- published_at
- updated_at

## User stories
### Public contributor stories
- As a visitor, the app should let a request be written in natural language so contribution feels immediate and creative.[cite:60][cite:67]
- As a visitor, the app should look almost blank at first so the main action is obvious.[cite:60]
- As a visitor, the app should show what happened to submitted requests so the platform feels trustworthy.[cite:64][cite:65]
- As a visitor, the app should allow support for ideas through voting without requiring heavy setup.[cite:64][cite:66]

### Governance stories
- As an operator, unsafe requests should be blocked before build to protect the product and the public.[cite:61]
- As an operator, the system should record decisions and state changes so outcomes can be audited.[cite:61][cite:70]
- As an operator, shipped changes should have visible summaries and dates so the platform closes the loop publicly.[cite:64][cite:65]

### AI workflow stories
- As an AI build agent, the system should provide a structured handoff from request text to implementation task so work is scoped clearly.[cite:61]
- As an AI QA agent, the system should provide acceptance criteria and state context so validation is deterministic.[cite:70]

## Acceptance criteria
### Submission
- Given a user on the home canvas, when the user enters valid request text and submits, then a new request record is created and becomes visible in the appropriate public surface.[cite:67][cite:70]
- Given an empty request, when the user attempts submission, then the system blocks the action and shows a clear validation message.[cite:67][cite:70]

### Voting
- Given a visible request, when a user upvotes it for the first time in the current day, then the vote count increases and the vote event is stored.[cite:65][cite:70]
- Given the same user and request on the same day, when the user attempts another upvote, then the system blocks the vote and explains the once-per-day rule.[cite:65]

### Pipeline
- Given active requests in multiple stages, when the user opens Pipeline, then requests are grouped by status and each item shows at least text, votes, and stage metadata.[cite:64][cite:65]

### Ethics gate
- Given a request that contains disallowed intent, when the system processes ethics review, then the request cannot proceed to build and receives a rejection or escalation outcome.[cite:61][cite:70]

### QA and release
- Given a request that has been implemented, when QA fails, then the request cannot be marked shipped.[cite:70]
- Given a request that has passed QA and release checks, when it is shipped, then the request shows shipped status, shipped timestamp, and public summary.[cite:65][cite:70]

### PRD visibility
- Given a visitor using the product, when the visitor opens the PRD section, then the document is readable in a public-friendly format and reflects the latest published version.[cite:61]

## Non-functional requirements
### Usability
The app must preserve a highly minimal first impression while still making the deeper product logic understandable through secondary views.[cite:60][cite:65]

### Accessibility
The app must support keyboard navigation, clear focus treatment, readable contrast, semantic structure, and understandable status messaging.[cite:61]

### Performance
The landing canvas should load quickly, and secondary views such as Pipeline and History should remain responsive even as request volume grows.[cite:61][cite:70]

### Reliability
State transitions must be traceable and resilient. Failed build or QA steps must not silently corrupt request status.[cite:61][cite:70]

### Security and abuse resistance
The product must sanitize user input, apply anti-spam controls, rate-limit submissions and votes, and maintain moderation and decision records.[cite:61][cite:66]

### Transparency
The public-facing product should expose enough information for people to understand how decisions are made without exposing sensitive internal implementation details.[cite:64][cite:65]

## Public content policy summary
Because this document is public and the product is public, the app should publish a concise rules summary derived from its governance model.[cite:61]

The public policy summary should state that the platform welcomes broad imagination and unconventional product ideas, but does not allow abuse, pornography, hate, harassment, illegal harm, privacy invasion, or other unsafe requests to proceed through the build pipeline.[cite:61]

## Recommended MVP release scope
The MVP should include the smallest complete loop that proves the concept publicly.[cite:60][cite:64]

Included in MVP:
- Minimal home canvas
- Request submission
- Public request list
- Voting with once-per-day restriction
- Pipeline view
- History view
- Request detail view
- Ethics review state
- Build state
- QA state
- Shipped state
- Public PRD page[cite:64][cite:65][cite:66]

Deferred beyond MVP:
- Rich accounts and profiles
- Complex comments or threaded discussion
- Reputation systems
- Monetary incentives
- Full organization workspaces
- Multi-language support
- Advanced analytics dashboards[cite:60][cite:67]

## Product copy guidance
Public-facing copy should sound calm, open, and confident. It should avoid sounding like a bug tracker, corporate ticketing tool, or chaotic meme forum.[cite:60]

Good examples of product language:
- “Describe what you want this app to become.”
- “Support ideas that deserve to move forward.”
- “See what is being reviewed, built, tested, and shipped.”
- “Read the product rules and vision.”

## Implementation guidance for AI coding agents
This document should guide AI coding agents at the level of user needs, flows, constraints, and acceptance criteria rather than forcing a specific technical stack. Effective requirements define what the product must do and the constraints it must respect, while leaving implementation choices open to engineering unless explicitly constrained.[cite:61][cite:67]

The first build should prioritize a clean information model, visible state machine, and public-facing reading experience for the PRD. The PRD must not live as an afterthought outside the product; it should be a first-class page in the app’s navigation model.[cite:61][cite:65]

## Release criteria
The MVP is ready for initial public launch when the following conditions are all met:[cite:61][cite:70]

- A visitor can submit a valid request from the blank-canvas home screen.[cite:67]
- A visitor can view and vote on public requests within the defined daily limit.[cite:65]
- The system displays live request statuses in Pipeline and past outcomes in History.[cite:64][cite:65]
- Requests can move through ethics, build, QA, and shipped states without ambiguity.[cite:61][cite:70]
- Unsafe requests are blocked from progressing to build.[cite:61]
- The PRD is publicly accessible from inside the app.[cite:61]
- Public copy, empty states, and status explanations are understandable to non-technical users.[cite:60][cite:70]

## Open questions
These questions should remain visible in the product team backlog because they affect how broad public participation should translate into execution behavior:[cite:61][cite:64]

- Should reading be fully public while submitting and voting require lightweight identity?
- How visible should rejected unsafe requests be to the public?
- Should the highest-voted request automatically enter review, or should operator override always remain possible?
- What categories of product changes can eventually be shipped with higher autonomy?
- How should duplicate merges affect vote counts and history continuity?
- How should the PRD version history be presented in the interface?[cite:64][cite:66]

## Final statement
Voice of the Crowd is designed as a public software product where collective imagination is broad but execution is structured. Its central promise is that the crowd can shape what the product becomes, while the platform makes that process visible, governed, and real.[cite:61][cite:64][cite:65]
