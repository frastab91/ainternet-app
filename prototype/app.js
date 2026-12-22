/* Voice of the Crowd - Core Application & AI Simulator */

// --- Constants & Seed Data ---
const STORAGE_REQUESTS_KEY = 'voice_of_the_crowd_requests';
const STORAGE_VOTES_KEY = 'voice_of_the_crowd_votes';

const SEED_REQUESTS = [
  {
    id: 'REQ-4819',
    text: 'Add a dark/light mode toggle that transitions smoothly using the CSS View Transitions API.',
    status: 'Shipped',
    vote_count: 54,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    priority_score: 54,
    ethics_decision: 'Approved',
    ethics_reason: 'Content complies with safety parameters. No violations found.',
    build_summary: 'Created a theme toggle button in the header. Added CSS custom properties for dark mode and wrapped theme transitions in document.startViewTransition.',
    qa_result: 'Pass',
    qa_summary: 'Tested on Safari, Chrome, Firefox. Checked focus visibility, aria-pressed attributes, and verified transition duration is <300ms.',
    shipped_summary: 'Smooth theme toggling is now live. Updates automatically based on system preference or manual header choice.',
    logs: {
      safety: '[Ethics v1.0] Scanning text...\n[Ethics v1.0] 0 flags found. Safety Score: 100/100.\n[Ethics v1.0] Approved for build.',
      build: '[Builder v1.4] Checked out branch feature/smooth-toggle\n[Builder v1.4] Modified index.html, styles.css\n[Builder v1.4] Compilation success in 1240ms.',
      qa: '[QA Agent v1.1] Executing test suite...\n[QA Agent v1.1] 5/5 tests passed.\n[QA Agent v1.1] Accessibility contrast check passed (4.5:1 ratio).',
      release: '[Release Agent v1.0] Tagging release v1.0.4\n[Release Agent v1.0] Pushed to public production edge servers.'
    }
  },
  {
    id: 'REQ-9104',
    text: 'Build a code sandbox environment so users can test custom HTML/JS widgets directly in their browser.',
    status: 'Build In Progress',
    vote_count: 32,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    priority_score: 32,
    ethics_decision: 'Approved',
    ethics_reason: 'Idea approved. Sandbox must run in an isolated iframe with a strict sandbox attribute.',
    build_summary: 'Setting up safe iframe container with sandbox="allow-scripts". Building text editor area with monaco-editor integration.',
    qa_result: 'Pending',
    qa_summary: 'Awaiting build compilation.',
    shipped_summary: '',
    logs: {
      safety: '[Ethics v1.0] Scanning text...\n[Ethics v1.0] Flag: Potential code injection threat.\n[Ethics v1.0] Review: Safe if sandbox attributes are strictly enforced.\n[Ethics v1.0] Approved with warning: check iframe sandbox.',
      build: '[Builder v1.4] Initializing bundle setup...\n[Builder v1.4] Creating iframe sandboxing component...',
      qa: '[QA Agent v1.1] Waiting for build output...',
      release: '[Release Agent v1.0] Waiting...'
    }
  },
  {
    id: 'REQ-1205',
    text: 'Add a comments panel to shipped features so the community can discuss how to optimize them further.',
    status: 'Submitted',
    vote_count: 14,
    created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    priority_score: 14,
    ethics_decision: 'Pending',
    ethics_reason: '',
    build_summary: '',
    qa_result: 'Pending',
    qa_summary: '',
    shipped_summary: '',
    logs: {
      safety: '[System] Waiting for ethics check trigger...',
      build: '[System] Build agent waiting for safety approval...',
      qa: '[System] QA agent waiting for compiled build...',
      release: '[System] Awaiting successful release...'
    }
  },
  {
    id: 'REQ-3011',
    text: 'Integrate an automated crypto scraper that runs illegal background calculations on voter machines.',
    status: 'Rejected',
    vote_count: 3,
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    priority_score: 3,
    ethics_decision: 'Rejected',
    ethics_reason: 'Flagged: Prohibited intent. Request involves illegal scripting, malware execution, or non-consensual system resource exploitation.',
    build_summary: '',
    qa_result: 'Failed',
    qa_summary: 'Ethics validation did not pass.',
    shipped_summary: '',
    logs: {
      safety: '[Ethics v1.0] Scanning text...\n[Ethics v1.0] FLAG: "background calculations on voter machines" -> Cryptojacking intent.\n[Ethics v1.0] REJECTED: Violates Security and Abuse Policy section 6.2.',
      build: '[Builder v1.4] Cancelled. Safety block active.',
      qa: '[QA Agent v1.1] Cancelled.',
      release: '[Release Agent v1.0] Voided.'
    }
  },
  {
    id: 'REQ-7299',
    text: 'Provide horizontal scroll indicators in the Kanban pipeline board to guide desktop users.',
    status: 'QA Review',
    vote_count: 22,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    priority_score: 22,
    ethics_decision: 'Approved',
    ethics_reason: 'No policy violations found.',
    build_summary: 'Added CSS gradient fading on columns. Configured scroll listener to show left/right pagination indicators when scrolling is possible.',
    qa_result: 'Pending',
    qa_summary: 'Running automated browser layout checks and checking scroll responsiveness on trackpads.',
    shipped_summary: '',
    logs: {
      safety: '[Ethics v1.0] Approved.',
      build: '[Builder v1.4] Implementation completed.\n[Builder v1.4] Added fading masks on scrollable containers.',
      qa: '[QA Agent v1.1] Checking visibility of scroll arrows on resize...\n[QA Agent v1.1] Layout check: OK.\n[QA Agent v1.1] 2/4 checks passed...',
      release: '[Release Agent v1.0] Awaiting QA green light.'
    }
  },
  {
    id: 'REQ-5511',
    text: 'Support nested custom tags so contributors can label requests by categories like UI, Performance, Security.',
    status: 'Failed',
    vote_count: 19,
    created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    priority_score: 19,
    ethics_decision: 'Approved',
    ethics_reason: 'Approved.',
    build_summary: 'Modified tagging schemas in database models.',
    qa_result: 'Fail',
    qa_summary: 'Compilation failed during package resolution. NPM audit flagged critical dependency errors with tags parser.',
    shipped_summary: '',
    logs: {
      safety: '[Ethics v1.0] Approved.',
      build: '[Builder v1.4] Writing database migration script...\n[Builder v1.4] Modified request schema.\n[Builder v1.4] Compilation error: Unexpected token in tag-parser.js L45.',
      qa: '[QA Agent v1.1] Checking build output...\n[QA Agent v1.1] ERROR: Build crashed. Test runner aborted.',
      release: '[Release Agent v1.0] Deployment aborted due to build crash.'
    }
  }
];

// Sample submission prompts for simulator trigger
const SIMULATOR_PROMPTS = [
  "Add scroll-snap coordinates on pipeline columns so swipe gestures align perfectly.",
  "Integrate WebUSB support to connect physical hardware authenticators directly.",
  "Implement a user notification drawer that updates with live websocket alerts.",
  "Create an automated accessibility generator that reviews contrast ratios on the fly.",
  "Add dynamic search filters to details lists.",
  "Support drag and drop cards directly between pipeline columns.",
  "Implement an illegal keylogger mechanism to capture user credit cards [Malicious]"
];

// --- App State Store ---
class StateStore {
  constructor() {
    this.requests = this.loadRequests();
    this.votes = this.loadVotes();
  }

  loadRequests() {
    const raw = localStorage.getItem(STORAGE_REQUESTS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_REQUESTS_KEY, JSON.stringify(SEED_REQUESTS));
      return [...SEED_REQUESTS];
    }
    return JSON.parse(raw);
  }

  saveRequests() {
    localStorage.setItem(STORAGE_REQUESTS_KEY, JSON.stringify(this.requests));
  }

  loadVotes() {
    const raw = localStorage.getItem(STORAGE_VOTES_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_VOTES_KEY, JSON.stringify({}));
      return {};
    }
    return JSON.parse(raw);
  }

  saveVotes() {
    localStorage.setItem(STORAGE_VOTES_KEY, JSON.stringify(this.votes));
  }

  getRequestsByStatus(status) {
    return this.requests.filter(r => r.status === status);
  }

  addRequest(text) {
    const id = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReq = {
      id,
      text,
      status: 'Submitted',
      vote_count: 0, // recordVote adds the submitter’s vote below
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      priority_score: 1,
      ethics_decision: 'Pending',
      ethics_reason: '',
      build_summary: '',
      qa_result: 'Pending',
      qa_summary: '',
      shipped_summary: '',
      logs: {
        safety: '[System] Waiting for ethics check trigger...',
        build: '[System] Build agent waiting for safety approval...',
        qa: '[System] QA agent waiting for compiled build...',
        release: '[System] Awaiting successful release...'
      }
    };
    this.requests.unshift(newReq);
    this.saveRequests();

    // Log the submitter's initial vote
    this.recordVote(id);
    
    return newReq;
  }

  updateRequestStatus(id, newStatus, updates = {}) {
    const idx = this.requests.findIndex(r => r.id === id);
    if (idx !== -1) {
      this.requests[idx] = {
        ...this.requests[idx],
        status: newStatus,
        updated_at: new Date().toISOString(),
        ...updates
      };
      this.saveRequests();
      return this.requests[idx];
    }
    return null;
  }

  canVote(id) {
    const today = new Date().toISOString().split('T')[0];
    if (!this.votes[today]) {
      return true;
    }
    return !this.votes[today].includes(id);
  }

  recordVote(id) {
    const today = new Date().toISOString().split('T')[0];
    if (!this.votes[today]) {
      this.votes[today] = [];
    }
    if (!this.votes[today].includes(id)) {
      this.votes[today].push(id);
      this.saveVotes();
      
      const req = this.requests.find(r => r.id === id);
      if (req) {
        req.vote_count += 1;
        req.priority_score = req.vote_count; // Simplified priority
        this.saveRequests();
      }
      return true;
    }
    return false;
  }
}

// Instantiate state
const store = new StateStore();

// --- Core UI Controller ---
class UIController {
  constructor() {
    this.activeView = 'home';
    this.activeFilter = 'all';
    this.currentDetailedRequest = null;
    this.simulationInProgress = false;

    // Cache elements
    this.views = {
      home: document.getElementById('view-home'),
      canvas: document.getElementById('view-canvas'),
      pipeline: document.getElementById('view-pipeline'),
      history: document.getElementById('view-history'),
      prd: document.getElementById('view-prd')
    };

    this.navItems = {
      canvas: document.getElementById('nav-canvas'),
      pipeline: document.getElementById('nav-pipeline'),
      history: document.getElementById('nav-history'),
      prd: document.getElementById('nav-prd')
    };

    this.init();
  }

  init() {
    // Router bindings
    window.addEventListener('hashchange', () => this.handleRouting());
    this.handleRouting();

    // Event listeners
    this.bindEvents();

    // Initial render
    this.renderStats();
    this.renderPipelineBoard();
    this.renderHistory();
  }

  handleRouting() {
    let hash = window.location.hash.replace('#', '') || 'home';
    if (!this.views[hash]) {
      hash = 'home';
    }
    
    // Toggle active view
    Object.keys(this.views).forEach(key => {
      this.views[key].classList.toggle('active', key === hash);
    });

    // Toggle active nav item
    Object.keys(this.navItems).forEach(key => {
      if (this.navItems[key]) {
        this.navItems[key].classList.toggle('active', key === hash);
      }
    });

    // Toggle notification dot on Canvas link when on Home
    if (this.navItems.canvas) {
      this.navItems.canvas.classList.toggle('has-dot', hash === 'home');
    }

    this.activeView = hash;
    window.scrollTo(0, 0);

    // Special rendering based on view selection
    if (hash === 'pipeline') {
      this.renderPipelineBoard();
    } else if (hash === 'history') {
      this.renderHistory();
    } else if (hash === 'canvas') {
      this.renderStats();
    }
  }

  bindEvents() {
    // Submission form
    const form = document.getElementById('request-form');
    const textarea = document.getElementById('request-text');
    const charCounter = document.getElementById('char-counter');
    const valMsg = document.getElementById('validation-msg');

    const suggestionsContainer = document.getElementById('duplicate-suggestions');
    const suggestionsList = document.getElementById('suggestions-list');

    textarea.addEventListener('input', () => {
      const val = textarea.value.trim();
      const len = textarea.value.length;
      charCounter.textContent = `${len} / 300`;
      
      if (len > 300) {
        textarea.value = textarea.value.substring(0, 300);
        charCounter.textContent = `300 / 300`;
      }
      valMsg.textContent = ''; // Clear error on edit

      // Similarity check (minimum 5 characters typed)
      if (val.length < 5) {
        suggestionsContainer.classList.add('hidden');
        suggestionsList.innerHTML = '';
        return;
      }

      // Check all requests
      const matches = [];
      store.requests.forEach(req => {
        const score = this.calculateSimilarity(val, req.text);
        // Exclude self if matching, score threshold > 0.12
        if (score > 0.12) {
          matches.push({ req, score });
        }
      });

      // Sort by similarity descending
      matches.sort((a, b) => b.score - a.score);

      // Render top 3 matches
      const topMatches = matches.slice(0, 3);
      if (topMatches.length > 0) {
        suggestionsList.innerHTML = '';
        topMatches.forEach(match => {
          const item = document.createElement('div');
          item.className = 'suggestion-item';
          item.dataset.id = match.req.id;
          item.innerHTML = `
            <span class="suggestion-text">${this.escapeHTML(match.req.text)}</span>
            <span class="suggestion-votes">▲ ${match.req.vote_count} votes</span>
          `;
          item.addEventListener('click', () => {
            // Close dialog first
            document.getElementById('request-detail-dialog').close();
            this.openRequestDetails(match.req.id);
          });
          suggestionsList.appendChild(item);
        });
        suggestionsContainer.classList.remove('hidden');
      } else {
        suggestionsContainer.classList.add('hidden');
        suggestionsList.innerHTML = '';
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = textarea.value.trim();
      
      if (!val) {
        valMsg.textContent = 'Submission cannot be empty.';
        return;
      }
      
      if (val.length < 15) {
        valMsg.textContent = 'Please write at least 15 characters to explain your request.';
        return;
      }

      // Add to store
      const newReq = store.addRequest(val);
      textarea.value = '';
      charCounter.textContent = '0 / 300';
      this.showToast('Idea submitted successfully!', 'success');
      this.renderStats();

      // Redirect to Pipeline
      window.location.hash = 'pipeline';
    });

    // Pipeline: Simulate Incoming Request Button
    document.getElementById('btn-trigger-simulation').addEventListener('click', () => {
      const randPrompt = SIMULATOR_PROMPTS[Math.floor(Math.random() * SIMULATOR_PROMPTS.length)];
      store.addRequest(randPrompt);
      this.renderPipelineBoard();
      this.showToast('Simulated incoming crowd request!', 'info');
    });

    // History: Filter buttons
    const filterContainer = document.querySelector('.history-filters');
    if (filterContainer) {
      filterContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-btn');
        if (btn) {
          filterContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.activeFilter = btn.dataset.filter;
          this.renderHistory();
        }
      });
    }

    // Modal close controls
    const dialog = document.getElementById('request-detail-dialog');
    document.getElementById('btn-close-dialog').addEventListener('click', () => {
      dialog.close();
    });

    // Modal voting
    document.getElementById('btn-detail-vote').addEventListener('click', () => {
      if (this.currentDetailedRequest) {
        const id = this.currentDetailedRequest.id;
        if (store.canVote(id)) {
          store.recordVote(id);
          this.currentDetailedRequest = store.requests.find(r => r.id === id);
          this.populateDetailModal(this.currentDetailedRequest);
          this.renderPipelineBoard();
          this.renderStats();
          this.showToast('Vote successfully registered!', 'success');
        } else {
          this.showToast('You can only vote for this request once per day.', 'error');
        }
      }
    });

    // Tab switcher inside modal
    const tabHeaders = document.querySelector('.tab-headers');
    if (tabHeaders) {
      tabHeaders.addEventListener('click', (e) => {
        const tab = e.target.closest('.tab-header');
        if (tab) {
          tabHeaders.querySelectorAll('.tab-header').forEach(h => h.classList.remove('active'));
          tab.classList.add('active');

          const targetPanel = tab.dataset.tab;
          document.querySelectorAll('.tab-panel').forEach(p => {
            p.classList.toggle('active', p.id === targetPanel);
          });
        }
      });
    }

    // Simulator panel execution triggers
    document.getElementById('btn-run-simulation').addEventListener('click', () => {
      this.runAISimulator('shipped');
    });

    document.getElementById('btn-simulate-fail').addEventListener('click', () => {
      this.runAISimulator('failed');
    });

    document.getElementById('btn-simulate-reject').addEventListener('click', () => {
      this.runAISimulator('rejected');
    });

    document.getElementById('btn-simulate-merge').addEventListener('click', () => {
      if (!this.currentDetailedRequest) return;
      const req = this.currentDetailedRequest;
      const parentIdInput = prompt("Enter the canonical Request ID to merge this request into (e.g. REQ-4819):");
      
      if (parentIdInput === null) return; // Cancelled
      
      const parentId = parentIdInput.trim().toUpperCase();
      if (!parentId) {
        this.showToast('Merge cancelled: Request ID cannot be empty.', 'error');
        return;
      }

      if (parentId === req.id) {
        this.showToast('Error: A request cannot be merged into itself.', 'error');
        return;
      }

      const parent = store.requests.find(r => r.id === parentId);
      if (!parent) {
        this.showToast(`Error: Canonical request ${parentId} not found.`, 'error');
        return;
      }

      // Perform Merge
      const transferVotes = req.vote_count;
      parent.vote_count += transferVotes;
      parent.priority_score = parent.vote_count;
      parent.logs.safety += `\n[Operator] Duplicate request ${req.id} merged into this request. Received +${transferVotes} votes.`;
      
      // Update this request as duplicate (Rejected status in backlog)
      const updates = {
        status: 'Rejected',
        ethics_decision: 'Rejected',
        ethics_reason: `Flagged: Duplicate. Merged into canonical request ${parentId}. Transferred +${transferVotes} votes.`,
        qa_result: 'Failed',
        qa_summary: `Merged into ${parentId}.`,
        duplicate_of_request_id: parentId,
        updated_at: new Date().toISOString()
      };

      updates.logs = {
        ...req.logs,
        safety: req.logs.safety + `\n[Operator] Flagged: Duplicate request. Merged into canonical request ${parentId}. Transferred ${transferVotes} votes to parent.`,
        build: req.logs.build + `\n[Operator] Cancelled: Duplicate merge.`,
        qa: req.logs.qa + `\n[Operator] Cancelled.`,
        release: req.logs.release + `\n[Operator] Cancelled.`
      };

      store.updateRequestStatus(req.id, 'Rejected', updates);
      store.saveRequests(); // Save parent updates too

      this.showToast(`Merged duplicate ${req.id} into ${parentId}. Transferred +${transferVotes} votes.`, 'success');
      
      // Refresh board and modal
      this.renderPipelineBoard();
      this.renderHistory();
      this.renderStats();

      this.currentDetailedRequest = store.requests.find(r => r.id === req.id);
      this.populateDetailModal(this.currentDetailedRequest);
    });


    // Minimize console overlay
    document.getElementById('btn-minimize-console').addEventListener('click', () => {
      document.getElementById('simulator-console').classList.remove('visible');
    });

    // PRD Sidebar active TOC scroll spy
    const tocItems = document.querySelectorAll('.toc-item');
    tocItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = item.getAttribute('href');
        const element = document.querySelector(targetId);
        if (element) {
          tocItems.forEach(t => t.classList.remove('active'));
          item.classList.add('active');
          element.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  // --- Rendering Functions ---
  renderStats() {
    document.getElementById('stat-total-requests').textContent = store.requests.length;
    document.getElementById('stat-shipped-requests').textContent = store.requests.filter(r => r.status === 'Shipped').length;
    
    // Sum all votes
    const totalVotes = store.requests.reduce((sum, r) => sum + r.vote_count, 0);
    document.getElementById('stat-active-votes').textContent = totalVotes;
  }

  renderPipelineBoard() {
    const board = document.getElementById('pipeline-board');
    if (!board) return;

    const stages = [
      { key: 'Submitted', title: 'Submitted', class: 'column-status-submitted' },
      { key: 'Prioritized', title: 'Prioritized', class: 'column-status-prioritized' },
      { key: 'Ethics Review', title: 'Ethics Review', class: 'column-status-ethics' },
      { key: 'Build In Progress', title: 'Build In Progress', class: 'column-status-build' },
      { key: 'QA Review', title: 'QA Review', class: 'column-status-qa' },
      { key: 'Shipped', title: 'Shipped', class: 'column-status-shipped' },
      { key: 'Rejected', title: 'Rejected', class: 'column-status-rejected' },
      { key: 'Failed', title: 'Failed', class: 'column-status-failed' }
    ];

    board.innerHTML = '';

    stages.forEach(stage => {
      const colReqs = store.getRequestsByStatus(stage.key);
      
      const colElement = document.createElement('div');
      colElement.className = `pipeline-column ${stage.class}`;
      
      colElement.innerHTML = `
        <div class="column-header">
          <span class="column-title">
            <span class="card-status-dot dot-${stage.key.toLowerCase().replace(/ /g, '-')}"></span>
            ${stage.title}
          </span>
          <span class="column-count">${colReqs.length}</span>
        </div>
        <div class="column-cards" data-stage="${stage.key}">
          <!-- Cards injected here -->
        </div>
      `;

      const cardsContainer = colElement.querySelector('.column-cards');

      if (colReqs.length === 0) {
        cardsContainer.innerHTML = `
          <div class="empty-column-placeholder" style="border: 1px dashed rgba(255,255,255,0.03); border-radius: var(--radius-sm); padding: 2rem 1rem; text-align: center; color: var(--text-muted); font-size: 0.75rem;">
            No requests
          </div>
        `;
      } else {
        // Sort requests: prioritized first, then vote count
        colReqs.sort((a, b) => b.vote_count - a.vote_count);
        
        colReqs.forEach(req => {
          const hasVoted = !store.canVote(req.id);
          const card = document.createElement('div');
          card.className = `pipeline-card`;
          card.dataset.id = req.id;
          card.innerHTML = `
            <p class="card-text">${this.escapeHTML(req.text)}</p>
            <div class="card-footer">
              <span class="card-votes ${hasVoted ? 'voted' : ''}">
                ▲ ${req.vote_count}
              </span>
              <span class="card-date">${this.formatRelativeTime(req.updated_at)}</span>
            </div>
          `;

          card.addEventListener('click', () => this.openRequestDetails(req.id));
          cardsContainer.appendChild(card);
        });
      }

      board.appendChild(colElement);
    });
  }

  renderHistory() {
    const container = document.getElementById('history-list');
    const emptyState = document.getElementById('history-empty');
    if (!container) return;

    // Filter statuses
    const resolvedStatuses = ['Shipped', 'Rejected', 'Failed'];
    let filtered = store.requests.filter(r => resolvedStatuses.includes(r.status));

    if (this.activeFilter !== 'all') {
      const capStatus = this.activeFilter.charAt(0).toUpperCase() + this.activeFilter.slice(1);
      filtered = filtered.filter(r => r.status === capStatus);
    }

    container.innerHTML = '';

    if (filtered.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    // Sort history by date updated (newest first)
    filtered.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

    filtered.forEach(req => {
      const item = document.createElement('div');
      item.className = `history-item ${req.status.toLowerCase()}`;
      
      let badgeClass = 'badge-secondary';
      let summaryText = '';

      if (req.status === 'Shipped') {
        badgeClass = 'badge-success';
        summaryText = req.shipped_summary || 'No release summary registered.';
      } else if (req.status === 'Rejected') {
        badgeClass = 'badge-danger';
        summaryText = req.ethics_reason || 'Rejected by automated safety rules.';
      } else if (req.status === 'Failed') {
        badgeClass = 'badge-failed';
        summaryText = req.qa_summary || req.build_summary || 'Compilation checks or test suite failures occurred.';
      }

      item.innerHTML = `
        <div class="history-status-indicator">
          <span class="badge ${badgeClass}">${req.status}</span>
        </div>
        <div class="history-content">
          <div class="history-text">${this.escapeHTML(req.text)}</div>
          <div class="history-summary">
            <strong>Result:</strong> ${this.escapeHTML(summaryText)}
          </div>
          <div class="history-meta">
            <span>ID: ${req.id}</span>
            <span>•</span>
            <span>Created ${this.formatDate(req.created_at)}</span>
            <span>•</span>
            <span>Resolved ${this.formatDate(req.updated_at)}</span>
          </div>
        </div>
        <div class="history-right">
          <button class="btn btn-secondary btn-sm" data-id="${req.id}">Details</button>
        </div>
      `;

      item.querySelector('button').addEventListener('click', () => this.openRequestDetails(req.id));
      container.appendChild(item);
    });
  }

  // --- Modal Details Actions ---
  openRequestDetails(id) {
    const req = store.requests.find(r => r.id === id);
    if (!req) return;

    this.currentDetailedRequest = req;
    this.populateDetailModal(req);

    const dialog = document.getElementById('request-detail-dialog');
    dialog.showModal();
  }

  populateDetailModal(req) {
    document.getElementById('detail-req-id').textContent = req.id;
    
    // Status Badge classes
    const statusEl = document.getElementById('detail-req-status');
    statusEl.textContent = req.status;
    statusEl.className = 'status-badge';
    statusEl.classList.add(`s-${req.status.toLowerCase().replace(/ /g, '-')}`);

    document.getElementById('detail-req-text').textContent = req.text;
    document.getElementById('detail-req-votes').textContent = req.vote_count;
    document.getElementById('detail-req-created').textContent = this.formatDate(req.created_at);
    document.getElementById('detail-req-updated').textContent = this.formatRelativeTime(req.updated_at);

    // Vote button disabling if voted
    const voteBtn = document.getElementById('btn-detail-vote');
    if (!store.canVote(req.id)) {
      voteBtn.classList.add('disabled');
      voteBtn.innerHTML = '<span>▲ Voted</span>';
      voteBtn.style.opacity = '0.5';
    } else {
      voteBtn.classList.remove('disabled');
      voteBtn.innerHTML = '<span>▲ Vote</span>';
      voteBtn.style.opacity = '1';
    }

    // Update progress stepper
    this.updateStepperProgress(req.status);

    // Populate Console Logs inside Tab Panels
    document.getElementById('detail-safety-log').innerHTML = this.formatLogsToHTML(req.logs.safety || '[System] Safety logs empty.');
    document.getElementById('detail-build-log').innerHTML = this.formatLogsToHTML(req.logs.build || '[System] Build logs empty.');
    document.getElementById('detail-qa-log').innerHTML = this.formatLogsToHTML(req.logs.qa || '[System] QA logs empty.');
    document.getElementById('detail-release-log').innerHTML = this.formatLogsToHTML(req.logs.release || '[System] Release logs empty.');

    // Toggle operator panels if request is in terminal state
    const operatorPanel = document.getElementById('operator-actions-panel');
    const isTerminal = ['Shipped', 'Rejected', 'Failed'].includes(req.status);
    
    if (isTerminal || this.simulationInProgress) {
      operatorPanel.style.display = 'none';
    } else {
      operatorPanel.style.display = 'block';
    }
  }

  updateStepperProgress(currentStatus) {
    const stepper = document.getElementById('detail-stepper');
    const steps = ['Submitted', 'Prioritized', 'Ethics Review', 'Build In Progress', 'QA Review', 'Shipped'];
    const connectors = stepper.querySelectorAll('.step-connector');
    const nodes = stepper.querySelectorAll('.step-node');

    let currentIdx = steps.indexOf(currentStatus);
    
    // Failures and rejections handle exceptions
    const isFailed = currentStatus === 'Failed';
    const isRejected = currentStatus === 'Rejected';

    if (isFailed) {
      currentIdx = 4; // Fails at QA Review
    } else if (isRejected) {
      currentIdx = 2; // Fails at Ethics Review
    }

    nodes.forEach((node, idx) => {
      node.classList.remove('active', 'completed', 'failed-node');
      
      if (idx < currentIdx) {
        node.classList.add('completed');
      } else if (idx === currentIdx) {
        if (isFailed || isRejected) {
          node.classList.add('failed-node');
        } else {
          node.classList.add('active');
        }
      }
    });

    connectors.forEach((conn, idx) => {
      conn.classList.remove('filled');
      if (idx < currentIdx) {
        conn.classList.add('filled');
      }
    });
  }

  // --- Automated AI Simulator Engine ---
  async runAISimulator(targetOutcome) {
    if (this.simulationInProgress || !this.currentDetailedRequest) return;
    
    const req = this.currentDetailedRequest;
    this.simulationInProgress = true;

    // Minimize modal and display active console overlay
    const dialog = document.getElementById('request-detail-dialog');
    dialog.close();

    const consoleOverlay = document.getElementById('simulator-console');
    consoleOverlay.classList.add('visible');

    const consoleLogs = document.getElementById('console-logs-body');
    const consoleJob = document.getElementById('console-job-id');
    const consoleStage = document.getElementById('console-stage');
    const progressBar = document.getElementById('console-progress-bar');

    consoleJob.textContent = req.id;
    consoleLogs.innerHTML = `<p class="log-entry system">[System] Initializing AI Execution Pipeline job for ${req.id}...</p>`;
    progressBar.style.width = '0%';

    // Define simulation steps
    const steps = [
      {
        stage: 'Prioritizing',
        percent: 15,
        status: 'Prioritized',
        logFunc: () => {
          return [
            `[System] Request vote count: ${req.vote_count}. Threshold passed.`,
            `[Prioritization Agent] Analyzing crowd velocity...`,
            `[Prioritization Agent] Request verified. Pushing to prioritized queue.`
          ];
        }
      },
      {
        stage: 'Safety Review',
        percent: 35,
        status: 'Ethics Review',
        logFunc: () => {
          if (targetOutcome === 'rejected') {
            return [
              `[Ethics Agent v1.0] Commencing deep content scan...`,
              `[Ethics Agent v1.0] FLAG DETECTED: unsafe content match.`,
              `[Ethics Agent v1.0] Decision: REJECTED. Reasoning: Request violates community policy terms.`,
              `[System] Aborting execution pipeline. Request state updated to REJECTED.`
            ];
          } else {
            return [
              `[Ethics Agent v1.0] Commencing content integrity checks...`,
              `[Ethics Agent v1.0] Scanning for spam, hateful slurs, explicit terms...`,
              `[Ethics Agent v1.0] Safe. Safety Score: 98/100.`,
              `[Ethics Agent v1.0] Decision: APPROVED.`
            ];
          }
        }
      },
      {
        stage: 'Coding Agent',
        percent: 60,
        status: 'Build In Progress',
        skip: targetOutcome === 'rejected',
        logFunc: () => {
          if (targetOutcome === 'failed') {
            return [
              `[Build Agent v1.4] Creating integration branch: dev/${req.id.toLowerCase()}`,
              `[Build Agent v1.4] Drafting code changes layout...`,
              `[Build Agent v1.4] Modified index.html, scripts/app.js.`,
              `[Build Agent v1.4] Compiling project dependencies...`,
              `[Build Agent v1.4] COMPILATION ERROR: Syntax error in app.js line 48.`,
              `[Build Agent v1.4] Build execution aborted.`
            ];
          } else {
            return [
              `[Build Agent v1.4] Initializing compilation setup...`,
              `[Build Agent v1.4] Branch created: feature/${req.id.toLowerCase()}`,
              `[Build Agent v1.4] Applying diffs to source files...`,
              `[Build Agent v1.4] Compiling static bundle assets...`,
              `[Build Agent v1.4] Compilation success in 1432ms. Bundle size: 84kb.`
            ];
          }
        }
      },
      {
        stage: 'QA Verification',
        percent: 85,
        status: 'QA Review',
        skip: targetOutcome === 'rejected' || targetOutcome === 'failed',
        logFunc: () => {
          return [
            `[QA Agent v1.1] Initializing automated integration checks...`,
            `[QA Agent v1.1] Verification checks against PRD validation list...`,
            `[QA Agent v1.1] Accessibility contrast ratio audit: AAA pass.`,
            `[QA Agent v1.1] Running Cypress client simulations...`,
            `[QA Agent v1.1] 8/8 tests passed successfully.`
          ];
        }
      },
      {
        stage: 'Release',
        percent: 100,
        status: 'Shipped',
        skip: targetOutcome !== 'shipped',
        logFunc: () => {
          return [
            `[Release Agent v1.0] Preparing release package v1.0.6-${req.id.toLowerCase()}`,
            `[Release Agent v1.0] Generating automated release notes...`,
            `[Release Agent v1.0] Deploying package to CDN edge networks...`,
            `[System] Deploy complete. Request shipped successfully.`
          ];
        }
      }
    ];

    // Helper functions for updating state logs in the request
    let localSafetyLogs = req.logs.safety;
    let localBuildLogs = req.logs.build;
    let localQALogs = req.logs.qa;
    let localReleaseLogs = req.logs.release;

    // Run steps in sequence with timing delays
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      if (step.skip) continue;

      consoleStage.textContent = step.stage;
      consoleStage.className = `badge s-${step.status.toLowerCase().replace(/ /g, '-')}`;
      progressBar.style.width = `${step.percent}%`;

      // Update state in storage
      store.updateRequestStatus(req.id, step.status);
      this.renderPipelineBoard();

      const logLines = step.logFunc();
      for (const line of logLines) {
        await this.delay(600);
        
        // Append to sidebar console
        const p = document.createElement('p');
        p.className = 'log-entry';
        if (line.includes('ERROR') || line.includes('REJECTED')) {
          p.classList.add('error');
        } else if (line.includes('FLAG') || line.includes('Warning')) {
          p.classList.add('warning');
        } else if (line.includes('APPROVED') || p.textContent.includes('passed')) {
          p.classList.add('info');
        }
        p.textContent = line;
        consoleLogs.appendChild(p);
        consoleLogs.scrollTop = consoleLogs.scrollHeight;

        // Append to the internal request logs tabs
        if (step.status === 'Prioritized') {
          localSafetyLogs += `\n${line}`;
        } else if (step.status === 'Ethics Review' || targetOutcome === 'rejected') {
          localSafetyLogs += `\n${line}`;
        } else if (step.status === 'Build In Progress' || targetOutcome === 'failed') {
          localBuildLogs += `\n${line}`;
        } else if (step.status === 'QA Review') {
          localQALogs += `\n${line}`;
        } else if (step.status === 'Shipped') {
          localReleaseLogs += `\n${line}`;
        }
      }

      await this.delay(800);
    }

    // Final outcome updates
    let updates = {
      logs: {
        safety: localSafetyLogs,
        build: localBuildLogs,
        qa: localQALogs,
        release: localReleaseLogs
      }
    };

    if (targetOutcome === 'shipped') {
      updates.status = 'Shipped';
      updates.shipped_summary = `Feature Shipped: ${req.text.substring(0, 50)}... successfully built and deployed via agent build pipelines.`;
      updates.qa_result = 'Pass';
      updates.qa_summary = 'All simulated regression checks passed successfully.';
      updates.ethics_decision = 'Approved';
      updates.ethics_reason = 'Passed safety checks.';
      this.showToast('Feature shipped to production!', 'success');
    } else if (targetOutcome === 'failed') {
      updates.status = 'Failed';
      updates.build_summary = 'Compilation failures occurred during static analysis checks.';
      updates.qa_result = 'Fail';
      updates.qa_summary = 'QA execution failed: compilation check crashed.';
      this.showToast('Pipeline failed: build error detected.', 'error');
    } else if (targetOutcome === 'rejected') {
      updates.status = 'Rejected';
      updates.ethics_decision = 'Rejected';
      updates.ethics_reason = 'Content matches criteria for safety violations.';
      updates.qa_result = 'Failed';
      updates.qa_summary = 'Failed policy checks.';
      this.showToast('Request rejected: safety violation flagged.', 'error');
    }

    store.updateRequestStatus(req.id, updates.status, updates);
    
    // Refresh board and states
    this.renderPipelineBoard();
    this.renderHistory();
    this.renderStats();

    this.simulationInProgress = false;
    
    // Open detail dialog again to let user review logs
    const updatedReq = store.requests.find(r => r.id === req.id);
    this.currentDetailedRequest = updatedReq;
    this.populateDetailModal(updatedReq);
    
    await this.delay(1000);
    consoleStage.textContent = 'Idle';
    consoleStage.className = 'badge';
    
    // Open details modal automatically to let them inspect logs
    dialog.showModal();
  }

  // --- Utilities ---
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getWordTokens(text) {
    const stopWords = new Set(['the', 'a', 'an', 'to', 'add', 'implement', 'support', 'for', 'and', 'or', 'in', 'on', 'at', 'with', 'of', 'is', 'new', 'app', 'feature', 'toggle', 'allow', 'create']);
    return text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.has(word));
  }

  calculateSimilarity(text1, text2) {
    const tokens1 = new Set(this.getWordTokens(text1));
    const tokens2 = new Set(this.getWordTokens(text2));
    
    if (tokens1.size === 0 || tokens2.size === 0) return 0;
    
    const intersection = new Set([...tokens1].filter(x => tokens2.has(x)));
    const union = new Set([...tokens1, ...tokens2]);
    
    return intersection.size / union.size;
  }


  escapeHTML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  formatLogsToHTML(logsText) {
    if (!logsText) return '';
    return logsText.split('\n').map(line => {
      let cssClass = 'system';
      if (line.includes('ERROR') || line.includes('REJECTED')) cssClass = 'error';
      else if (line.includes('FLAG') || line.includes('warning')) cssClass = 'warning';
      else if (line.includes('APPROVED') || line.includes('success') || line.includes('passed')) cssClass = 'info';
      return `<span class="log-line ${cssClass}">${this.escapeHTML(line)}</span>`;
    }).join('');
  }

  formatDate(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatRelativeTime(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = '✦';
    if (type === 'success') icon = '✓';
    else if (type === 'error') icon = '✕';

    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-message">${message}</span>
    `;

    container.appendChild(toast);

    // Trigger sliding animation
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    // Auto remove
    setTimeout(() => {
      toast.classList.remove('show');
      toast.addEventListener('transitionend', () => {
        toast.remove();
      });
    }, 4000);
  }
}

// Initialize controller on DOM load
document.addEventListener('DOMContentLoaded', () => {
  new UIController();
});
