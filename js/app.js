/**
 * Handshake Student Prototype — My jobs Tracker & Follow-Up Drawer
 *
 * All data is stored client-side in localStorage so reviewers can click
 * through every workflow without a backend or Handshake account.
 */

(function () {
  const STORAGE_KEY = 'hs_my_jobs_proto_v1';
  const STAGES = ['All', 'Saved', 'Applied', 'Interviewing', 'Hired', 'Declined'];
  const STATUS_RANK = { Saved: 1, Applied: 2, Interviewing: 3, Hired: 4, Declined: 5 };
  const MS_PER_DAY = 24 * 60 * 60 * 1000;

  const { STUDENT_PROFILE, STAGE_OPTIONS, SEED_JOBS, SEED_INBOX } = window.HS_DATA;

  // ---------- Application State ----------
  let state = loadState();
  let ui = {
    view: 'my-jobs',           // 'my-jobs' | 'inbox' | 'stub'
    stubLabel: '',
    demoMode: 'normal',        // 'normal' | 'loading' | 'empty' | 'error'
    stage: 'All',
    search: '',
    chips: new Set(),          // 'closing' | 'followup' | 'external' | 'direct' | 'notes' | 'confirm'
    sortKey: 'updatedDate',    // 'company' | 'updatedDate' | 'status' | 'pulse'
    sortDir: 'desc',
    selectedId: null,
    composerOpen: false,
    composerTone: 'checkin',   // 'checkin' | 'event' | 'thankyou'
    composerDraft: '',
    confirmWithdrawId: null
  };

  function cloneSeed() {
    return {
      jobs: JSON.parse(JSON.stringify(SEED_JOBS)),
      inbox: JSON.parse(JSON.stringify(SEED_INBOX))
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.jobs) && Array.isArray(parsed.inbox)) {
          return parsed;
        }
      }
    } catch (_) {
      // Ignore corrupted localStorage and fall back to seed data
    }
    return cloneSeed();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota errors in private mode
    }
  }

  // ---------- Helpers ----------
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function startOfToday() {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    return d;
  }

  function parseDate(dateStr) {
    if (!dateStr) return null;
    const clean = dateStr.slice(0, 10);
    const [y, m, d] = clean.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }

  function daysFromToday(dateStr) {
    const target = parseDate(dateStr);
    if (!target) return null;
    return Math.round((target.getTime() - startOfToday().getTime()) / MS_PER_DAY);
  }

  function formatShortDate(dateStr) {
    const d = parseDate(dateStr);
    if (!d) return '—';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function formatDateTime(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return formatShortDate(isoStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
      ' · ' +
      d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }

  function relativeUpdated(dateStr) {
    const diff = daysFromToday(dateStr);
    if (diff === null) return '—';
    if (diff === 0) return 'Today';
    if (diff === -1) return 'Yesterday';
    if (diff < 0) return `${Math.abs(diff)}d ago`;
    return `In ${diff}d`;
  }

  function initials(name) {
    return (name || '?')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0].toUpperCase())
      .join('');
  }

  // ---------- Domain Signals (The Core Feature!) ----------
  function isClosingSoon(job) {
    if (job.status !== 'Saved' || !job.deadlineDate) return false;
    const d = daysFromToday(job.deadlineDate);
    return d !== null && d >= 0 && d <= 4;
  }

  function needsExternalConfirm(job) {
    return job.status === 'Applied' && !job.externalConfirmed;
  }

  function isFollowUpDue(job) {
    if (job.status !== 'Applied' || !job.externalConfirmed || job.followUpSentAt) return false;
    if (!job.appliedDate || !Array.isArray(job.typicalResponseDays)) return false;
    const elapsed = -daysFromToday(job.appliedDate);
    return elapsed > job.typicalResponseDays[1];
  }

  function getPulse(job) {
    if (needsExternalConfirm(job)) {
      return {
        tone: 'warn',
        priority: 1,
        label: 'Confirm external submit',
        sub: `Clicked ${relativeUpdated(job.appliedDate)}`,
        needsConfirm: true
      };
    }
    if (job.status === 'Saved' && job.deadlineDate) {
      const left = daysFromToday(job.deadlineDate);
      if (left !== null && left >= 0 && left <= 4) {
        return {
          tone: 'danger',
          priority: 2,
          label: left === 0 ? 'Closes today' : `Closes in ${left} day${left === 1 ? '' : 's'}`,
          sub: `Deadline ${formatShortDate(job.deadlineDate)}`
        };
      }
      return {
        tone: 'neutral',
        priority: 6,
        label: left !== null && left > 4 ? `Closes ${formatShortDate(job.deadlineDate)}` : 'Draft saved',
        sub: job.resume || 'Attach resume before applying'
      };
    }
    if (job.status === 'Interviewing') {
      if (job.nextInterview) {
        const left = daysFromToday(job.nextInterview.date);
        const when = left === 0 ? 'Today' : left === 1 ? 'Tomorrow' : formatShortDate(job.nextInterview.date);
        return {
          tone: 'teal',
          priority: 3,
          label: `${when} · ${job.nextInterview.time}`,
          sub: job.nextInterview.label
        };
      }
      return {
        tone: 'teal',
        priority: 4,
        label: job.subStage || 'Interviewing',
        sub: 'Prep checklist open'
      };
    }
    if (isFollowUpDue(job)) {
      const elapsed = -daysFromToday(job.appliedDate);
      const [lo, hi] = job.typicalResponseDays;
      return {
        tone: 'warn',
        priority: 2,
        label: `Follow-up due · Day ${elapsed}`,
        sub: `Typical response ${lo}–${hi}d`
      };
    }
    if (job.status === 'Applied') {
      if (job.followUpSentAt) {
        return {
          tone: 'ok',
          priority: 5,
          label: 'Follow-up sent',
          sub: formatShortDate(job.followUpSentAt)
        };
      }
      const elapsed = Math.max(0, -daysFromToday(job.appliedDate));
      const [lo, hi] = job.typicalResponseDays || [5, 10];
      return {
        tone: 'neutral',
        priority: 5,
        label: `Day ${elapsed} · In window`,
        sub: `Typical response ${lo}–${hi}d`
      };
    }
    if (job.status === 'Hired') {
      return {
        tone: 'ok',
        priority: 7,
        label: 'Offer confirmed',
        sub: `Updated ${formatShortDate(job.updatedDate)}`
      };
    }
    return {
      tone: 'neutral',
      priority: 8,
      label: 'Closed',
      sub: job.notes ? 'Notes saved for next cycle' : 'No action needed'
    };
  }

  function getFilteredJobs() {
    const q = ui.search.trim().toLowerCase();
    const list = state.jobs.filter(job => {
      if (ui.stage !== 'All' && job.status !== ui.stage) return false;
      if (ui.chips.has('closing') && !isClosingSoon(job)) return false;
      if (ui.chips.has('followup') && !isFollowUpDue(job)) return false;
      if (ui.chips.has('confirm') && !needsExternalConfirm(job)) return false;
      if (ui.chips.has('external') && job.channel === 'Handshake Direct') return false;
      if (ui.chips.has('direct') && job.channel !== 'Handshake Direct') return false;
      if (ui.chips.has('notes') && !(job.notes && job.notes.trim())) return false;
      if (q) {
        const hay = [job.company, job.role, job.location, job.notes, job.channel, job.subStage, job.resume].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      const dir = ui.sortDir === 'asc' ? 1 : -1;
      if (ui.sortKey === 'company') {
        return a.company.localeCompare(b.company) * dir;
      }
      if (ui.sortKey === 'status') {
        return ((STATUS_RANK[a.status] || 99) - (STATUS_RANK[b.status] || 99)) * dir;
      }
      if (ui.sortKey === 'pulse') {
        return (getPulse(a).priority - getPulse(b).priority) * dir;
      }
      return (a.updatedDate || '').localeCompare(b.updatedDate || '') * dir;
    });

    return list;
  }

  // ---------- Toast ----------
  function showToast(message) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span>${esc(message)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2800);
  }

  // ---------- View Navigation ----------
  function setView(view, stubLabel = '') {
    ui.view = view;
    ui.stubLabel = stubLabel;
    closeMobileSidebar();

    document.getElementById('viewMyJobs').hidden = view !== 'my-jobs';
    document.getElementById('viewInbox').hidden = view !== 'inbox';
    document.getElementById('viewStub').hidden = view !== 'stub';

    // Update sidebar active states
    document.querySelectorAll('.nav-item, .nav-subitem, .mbn-item').forEach(btn => {
      btn.classList.remove('active');
      btn.removeAttribute('aria-current');
    });

    if (view === 'my-jobs') {
      document.getElementById('nav-jobs').classList.add('active');
      document.getElementById('nav-my-jobs').classList.add('active');
      document.getElementById('nav-my-jobs').setAttribute('aria-current', 'page');
      document.querySelector('.mbn-item[data-view="my-jobs"]').classList.add('active');
      setBreadcrumbs('Jobs', 'My jobs');
    } else if (view === 'inbox') {
      document.getElementById('nav-inbox').classList.add('active');
      document.getElementById('nav-inbox').setAttribute('aria-current', 'page');
      document.querySelector('.mbn-item[data-view="inbox"]').classList.add('active');
      setBreadcrumbs('Student', 'Inbox');
      // Mark messages read when viewing inbox
      state.inbox.forEach(m => { m.unread = false; });
      saveState();
      renderInbox();
    } else {
      const targetBtn = document.querySelector(`.nav-item[data-view="${stubLabel.toLowerCase()}"], .nav-subitem[data-view="${stubLabel.toLowerCase()}"]`);
      if (targetBtn) targetBtn.classList.add('active');
      setBreadcrumbs('Student', stubLabel);
      document.getElementById('stubTitle').textContent = `${stubLabel} isn’t part of this prototype`;
      document.getElementById('stubDesc').innerHTML = `To keep this project focused on one student workflow, only <strong>My jobs</strong> (plus connected <strong>Inbox</strong> follow-ups) is interactive.`;
    }

    updateBadges();
  }

  function setBreadcrumbs(parent, current) {
    document.getElementById('breadcrumbs').innerHTML =
      `<span class="crumb-parent">${esc(parent)}</span><span class="crumb-sep" aria-hidden="true">/</span><span class="crumb-current">${esc(current)}</span>`;
  }

  function updateBadges() {
    document.getElementById('sidebarJobsCount').textContent = state.jobs.length;
    document.getElementById('totalCountPill').textContent = `${state.jobs.length} total`;
    const unread = state.inbox.filter(m => m.unread).length;
    const badge = document.getElementById('inboxBadge');
    const bellDot = document.getElementById('bellDot');
    badge.textContent = unread;
    badge.style.display = unread > 0 ? 'inline-flex' : 'none';
    bellDot.style.display = unread > 0 ? 'block' : 'none';
  }

  // ---------- Render: Attention Strip ----------
  function renderAttentionStrip() {
    const closingCount = state.jobs.filter(isClosingSoon).length;
    const followUpCount = state.jobs.filter(isFollowUpDue).length;
    const confirmCount = state.jobs.filter(needsExternalConfirm).length;

    const strip = document.getElementById('attentionStrip');
    if (closingCount === 0 && followUpCount === 0 && confirmCount === 0) {
      strip.innerHTML = `<span class="attention-label">All caught up</span><span style="font-size:13px;color:var(--hs-ink-secondary)">No urgent deadlines, pending confirmations, or overdue follow-ups right now.</span>`;
      return;
    }

    const parts = [`<span class="attention-label">Needs attention</span>`];
    if (closingCount > 0) {
      parts.push(`<button type="button" class="attention-chip ${ui.chips.has('closing') ? 'active' : ''}" data-attn="closing"><span class="dot dot-danger" aria-hidden="true"></span>${closingCount} saved closing soon</button>`);
    }
    if (followUpCount > 0) {
      parts.push(`<button type="button" class="attention-chip ${ui.chips.has('followup') ? 'active' : ''}" data-attn="followup"><span class="dot dot-warn" aria-hidden="true"></span>${followUpCount} follow-up${followUpCount === 1 ? '' : 's'} due</button>`);
    }
    if (confirmCount > 0) {
      parts.push(`<button type="button" class="attention-chip ${ui.chips.has('confirm') ? 'active' : ''}" data-attn="confirm"><span class="dot dot-teal" aria-hidden="true"></span>${confirmCount} external to confirm</button>`);
    }
    if (ui.chips.size > 0 || ui.stage !== 'All' || ui.search.trim()) {
      parts.push(`<button type="button" class="attention-clear" id="clearAllFiltersBtn">Reset filters</button>`);
    }
    strip.innerHTML = parts.join('');
  }

  // ---------- Render: Tabs & Chips ----------
  function renderTabs() {
    const bar = document.getElementById('stageTabs');
    bar.innerHTML = STAGES.map(stage => {
      const count = stage === 'All' ? state.jobs.length : state.jobs.filter(j => j.status === stage).length;
      const active = ui.stage === stage;
      return `<button type="button" role="tab" aria-selected="${active}" class="tab-btn ${active ? 'active' : ''}" data-stage="${stage}">
        <span>${stage}</span>
        <span class="tab-count tabular">${count}</span>
      </button>`;
    }).join('');
  }

  function renderChips() {
    document.querySelectorAll('#filterChips .chip-btn').forEach(btn => {
      btn.classList.toggle('active', ui.chips.has(btn.dataset.chip));
    });
  }

  // ---------- Render: Main Tracker Region ----------
  function renderTracker() {
    const region = document.getElementById('trackerRegion');
    updateBadges();
    renderAttentionStrip();
    renderTabs();
    renderChips();

    if (ui.demoMode === 'loading') {
      region.innerHTML = renderLoadingSkeleton();
      return;
    }

    if (ui.demoMode === 'error') {
      region.innerHTML = `
        <div class="state-panel" role="alert">
          <div class="state-icon error">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>
          </div>
          <h2 class="state-title">Couldn’t load your saved jobs</h2>
          <p class="state-desc">We hit a temporary hiccup syncing your applications. Your private notes and drafts are still saved safely on this device.</p>
          <div class="state-actions">
            <button type="button" class="btn btn-primary" id="retryLoadBtn">Retry loading applications</button>
          </div>
        </div>`;
      return;
    }

    if (ui.demoMode === 'empty') {
      region.innerHTML = `
        <div class="state-panel">
          <div class="state-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </div>
          <h2 class="state-title">Your tracker is empty</h2>
          <p class="state-desc">Save roles on Handshake or add an application from an external portal to track deadlines, resumes, and follow-ups in one place.</p>
          <div class="state-actions">
            <button type="button" class="btn btn-secondary" id="emptyResetDemoBtn">Restore sample jobs</button>
            <button type="button" class="btn btn-primary" id="emptyAddJobBtn">+ Add external job</button>
          </div>
        </div>`;
      return;
    }

    const rows = getFilteredJobs();
    if (rows.length === 0) {
      region.innerHTML = `
        <div class="state-panel">
          <div class="state-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          </div>
          <h2 class="state-title">No matching jobs</h2>
          <p class="state-desc">Try clearing a filter chip or searching with a different company, role, or location keyword.</p>
          <div class="state-actions">
            <button type="button" class="btn btn-secondary" id="emptyClearFiltersBtn">Clear all filters</button>
          </div>
        </div>`;
      return;
    }

    const sortArrow = key => {
      if (ui.sortKey !== key) return '<span class="sort-arrow" aria-hidden="true">↕</span>';
      return `<span class="sort-arrow" aria-hidden="true">${ui.sortDir === 'asc' ? '↑' : '↓'}</span>`;
    };

    const tableRowsHtml = rows.map(job => {
      const pulse = getPulse(job);
      const isSelected = job.id === ui.selectedId;
      return `
        <tr data-job-id="${esc(job.id)}" class="${isSelected ? 'selected' : ''}" tabindex="0" aria-label="${esc(job.company)} — ${esc(job.role)}, ${esc(job.status)}">
          <td>
            <div class="company-cell">
              <span class="company-logo" style="background:${esc(job.brandBg)};color:${esc(job.brandFg)}" aria-hidden="true">${esc(job.monogram)}</span>
              <div>
                <div class="company-name">${esc(job.company)}</div>
                <div class="channel-micro">${esc(job.channel)}</div>
              </div>
            </div>
          </td>
          <td>
            <div class="role-title">${esc(job.role)}</div>
            <div class="role-meta">
              ${job.resume ? `<span class="doc-tag" title="${esc(job.resume)}">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>
                <span class="doc-name">${esc(job.resume)}</span>
              </span>` : ''}
              ${job.notes && job.notes.trim() ? `<span title="Contains private notes" style="color:var(--hs-teal);font-weight:600">• Note</span>` : ''}
            </div>
          </td>
          <td class="date-cell tabular">
            <div>${formatShortDate(job.updatedDate)}</div>
            <div style="font-size:11.5px;color:var(--hs-ink-muted)">${relativeUpdated(job.updatedDate)}</div>
          </td>
          <td class="location-cell">${esc(job.location.split('·')[0].trim())}</td>
          <td>
            <span class="status-pill status-${esc(job.status)}">${esc(job.status)}</span>
            ${job.status === 'Interviewing' && job.subStage ? `<div class="substage-micro">${esc(job.subStage)}</div>` : ''}
          </td>
          <td class="pulse-cell">
            <span class="pulse-badge pulse-${pulse.tone}">${esc(pulse.label)}</span>
            <div class="pulse-sub tabular">${esc(pulse.sub)}</div>
            ${pulse.needsConfirm ? `
              <div class="inline-confirm" data-stop-row="true">
                <button type="button" class="btn btn-primary btn-sm" data-confirm-yes="${esc(job.id)}">Yes, applied</button>
                <button type="button" class="btn btn-secondary btn-sm" data-confirm-no="${esc(job.id)}">Not yet</button>
              </div>` : ''}
          </td>
          <td class="row-chevron" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 18 6-6-6-6"/></svg>
          </td>
        </tr>`;
    }).join('');

    const mobileCardsHtml = rows.map(job => {
      const pulse = getPulse(job);
      return `
        <button type="button" class="mobile-job-card" data-job-id="${esc(job.id)}">
          <div class="mc-top">
            <div class="mc-company-row">
              <span class="company-logo" style="background:${esc(job.brandBg)};color:${esc(job.brandFg)}" aria-hidden="true">${esc(job.monogram)}</span>
              <div style="min-width:0">
                <div class="company-name">${esc(job.company)}</div>
                <div class="channel-micro">${esc(job.channel)}</div>
              </div>
            </div>
            <span class="status-pill status-${esc(job.status)}">${esc(job.status)}</span>
          </div>
          <div class="mc-role">${esc(job.role)}</div>
          <div class="mc-meta">${esc(job.location)} · Updated ${relativeUpdated(job.updatedDate)}</div>
          <div class="mc-bottom">
            <span class="pulse-badge pulse-${pulse.tone}">${esc(pulse.label)}</span>
            <span style="font-size:12px;color:var(--hs-teal);font-weight:600">Details →</span>
          </div>
        </button>`;
    }).join('');

    region.innerHTML = `
      <div class="table-card">
        <div class="table-scroll">
          <table class="jobs-table">
            <thead>
              <tr>
                <th><button type="button" class="sort-btn ${ui.sortKey === 'company' ? 'active' : ''}" data-sort="company">Company ${sortArrow('company')}</button></th>
                <th>Role &amp; resume</th>
                <th><button type="button" class="sort-btn ${ui.sortKey === 'updatedDate' ? 'active' : ''}" data-sort="updatedDate">Date updated ${sortArrow('updatedDate')}</button></th>
                <th>Location</th>
                <th><button type="button" class="sort-btn ${ui.sortKey === 'status' ? 'active' : ''}" data-sort="status">Status ${sortArrow('status')}</button></th>
                <th><button type="button" class="sort-btn ${ui.sortKey === 'pulse' ? 'active' : ''}" data-sort="pulse">Next step / pulse ${sortArrow('pulse')}</button></th>
                <th aria-label="Open details"></th>
              </tr>
            </thead>
            <tbody>${tableRowsHtml}</tbody>
          </table>
        </div>
        <div class="table-footer tabular">
          <span>Showing <strong>${rows.length}</strong> of ${state.jobs.length} tracked jobs · Click any row to open details</span>
          <span>Response windows are simulated estimates</span>
        </div>
        <div class="mobile-cards">${mobileCardsHtml}</div>
      </div>`;
  }

  function renderLoadingSkeleton() {
    const row = () => `
      <div class="skeleton-row">
        <div class="skel-flex"><div class="skel skel-box"></div><div style="flex:1"><div class="skel" style="width:72%;margin-bottom:6px"></div><div class="skel" style="width:45%;height:9px"></div></div></div>
        <div><div class="skel" style="width:88%;margin-bottom:6px"></div><div class="skel" style="width:52%;height:9px"></div></div>
        <div class="skel" style="width:60%"></div>
        <div class="skel" style="width:70%"></div>
        <div class="skel" style="width:76%;height:22px;border-radius:99px"></div>
        <div class="skel" style="width:86%;height:22px;border-radius:6px"></div>
      </div>`;
    return `<div class="table-card" aria-busy="true" aria-label="Loading jobs">${row()}${row()}${row()}${row()}${row()}</div>`;
  }

  // ---------- Follow-Up Message Draft Templates ----------
  function buildFollowUpDraft(job, tone) {
    const first = job.recruiter?.name?.startsWith('University') ? 'Team' : job.recruiter.name.split(' ')[0];
    const appliedStr = job.appliedDate ? formatShortDate(job.appliedDate) : 'recently';
    if (tone === 'event') {
      const eventName = job.linkedEvent ? job.linkedEvent.title : 'your recent campus session';
      return `Hi ${first},\n\nIt was great connecting around ${eventName}. I submitted my application for the ${job.role} role at ${job.company} on ${appliedStr} (attached ${job.resume || 'my resume'}) and wanted to reiterate my interest.\n\nHappy to share any extra details or project links if helpful!\n\nBest,\nMaya Chen\nPacific State University ’27`;
    }
    if (tone === 'thankyou') {
      return `Hi ${first},\n\nThank you again for taking the time to speak with me about the ${job.role} role at ${job.company}. I really enjoyed learning more about what the team is building and would love to contribute this summer.\n\nPlease let me know if there’s anything else I can send over in the meantime.\n\nBest,\nMaya Chen`;
    }
    return `Hi ${first},\n\nI hope your week is going well! I applied for the ${job.role} role at ${job.company} on ${appliedStr} (${job.resume || 'resume attached'}) and wanted to briefly check in on next steps in the review process.\n\nThanks so much for your time—I’m really excited about the team.\n\nBest,\nMaya Chen\nPacific State University ’27`;
  }

  // ---------- Render: Slide-Over Detail Drawer ----------
  function openDrawer(jobId) {
    ui.selectedId = jobId;
    ui.composerOpen = false;
    ui.confirmWithdrawId = null;
    renderTracker();
    renderDrawer();

    document.getElementById('detailDrawer').classList.add('open');
    document.getElementById('detailDrawer').setAttribute('aria-hidden', 'false');
    document.getElementById('drawerBackdrop').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    ui.selectedId = null;
    ui.composerOpen = false;
    ui.confirmWithdrawId = null;
    document.getElementById('detailDrawer').classList.remove('open');
    document.getElementById('detailDrawer').setAttribute('aria-hidden', 'true');
    document.getElementById('drawerBackdrop').classList.remove('open');
    document.body.style.overflow = '';
    renderTracker();
  }

  function stepDrawer(delta) {
    const rows = getFilteredJobs();
    if (rows.length === 0) return;
    const idx = rows.findIndex(j => j.id === ui.selectedId);
    const nextIdx = (idx + delta + rows.length) % rows.length;
    openDrawer(rows[nextIdx].id);
  }

  function renderDrawer() {
    const job = state.jobs.find(j => j.id === ui.selectedId);
    if (!job) return;

    const rows = getFilteredJobs();
    const idx = rows.findIndex(j => j.id === job.id);
    document.getElementById('drawerPosLabel').textContent = idx >= 0 ? `${idx + 1} of ${rows.length}` : '';

    const isExternal = job.channel !== 'Handshake Direct';
    const elapsed = job.appliedDate ? Math.max(0, -daysFromToday(job.appliedDate)) : 0;
    const [lo, hi] = job.typicalResponseDays || [5, 10];
    const scaleMax = Math.max(hi + 8, elapsed + 2, 18);
    const fillPct = Math.min(100, (elapsed / scaleMax) * 100);
    const winStartPct = (lo / scaleMax) * 100;
    const winWidthPct = ((hi - lo) / scaleMax) * 100;
    const overdue = elapsed > hi && job.status === 'Applied' && !job.followUpSentAt;

    const docOptions = STUDENT_PROFILE.documents
      .filter(d => d.toLowerCase().includes('resume'))
      .map(doc => `<option value="${esc(doc)}" ${job.resume === doc ? 'selected' : ''}>${esc(doc)}</option>`)
      .join('');

    const stageOptions = STAGE_OPTIONS.map(s => `<option value="${esc(s)}" ${job.subStage === s ? 'selected' : ''}>${esc(s)}</option>`).join('');

    // Primary contextual CTA row
    let primaryActions = '';
    if (job.status === 'Saved') {
      primaryActions = `
        <button type="button" class="btn btn-lime" data-action="mark-applied">Mark as applied</button>
        <button type="button" class="btn btn-secondary" data-action="toggle-composer">Draft outreach note</button>`;
    } else if (needsExternalConfirm(job)) {
      primaryActions = `
        <button type="button" class="btn btn-primary" data-confirm-yes="${esc(job.id)}">Confirm I submitted</button>
        <button type="button" class="btn btn-secondary" data-confirm-no="${esc(job.id)}">Move back to Saved</button>`;
    } else if (job.status === 'Applied' || job.status === 'Interviewing') {
      primaryActions = `
        <button type="button" class="btn btn-primary" data-action="toggle-composer">${ui.composerOpen ? 'Hide follow-up draft' : 'Draft follow-up'}</button>
        ${job.status === 'Applied' ? `<button type="button" class="btn btn-secondary" data-action="move-interview">Got an interview</button>` : ''}`;
    }

    // Callouts
    let calloutHtml = '';
    if (needsExternalConfirm(job)) {
      calloutHtml = `
        <div class="callout warn">
          <strong>Did you finish submitting on ${esc(job.channel)}?</strong>
          <span>Handshake opens external sites in a new tab and can’t see if you clicked final submit. Confirm here to start response-window tracking.</span>
        </div>`;
    } else if (isClosingSoon(job)) {
      const left = daysFromToday(job.deadlineDate);
      calloutHtml = `
        <div class="callout danger">
          <strong>Closing in ${left} day${left === 1 ? '' : 's'} (${formatShortDate(job.deadlineDate)})</strong>
          <span>Finish tailoring your resume and submit before the posting expires on Handshake.</span>
        </div>`;
    } else if (job.nextInterview) {
      calloutHtml = `
        <div class="callout info">
          <strong>Upcoming: ${esc(job.nextInterview.label)}</strong>
          <span>${formatShortDate(job.nextInterview.date)} at ${esc(job.nextInterview.time)} · Use the prep checklist below to keep track.</span>
        </div>`;
    }

    // Follow-up Composer
    let composerHtml = '';
    if (ui.composerOpen) {
      composerHtml = `
        <div class="drawer-section">
          <div class="section-head">
            <h3 class="section-title">Follow-up composer</h3>
            <span class="source-tag source-sim">Simulated Inbox send</span>
          </div>
          <div class="composer-card">
            <div class="tone-pills">
              <button type="button" class="tone-pill ${ui.composerTone === 'checkin' ? 'active' : ''}" data-tone="checkin">Polite check-in</button>
              <button type="button" class="tone-pill ${ui.composerTone === 'event' ? 'active' : ''}" data-tone="event">Post-fair reminder</button>
              <button type="button" class="tone-pill ${ui.composerTone === 'thankyou' ? 'active' : ''}" data-tone="thankyou">Post-interview thank you</button>
            </div>
            <div class="composer-to">To: <strong>${esc(job.recruiter.name)}</strong> (${esc(job.recruiter.email)})</div>
            <textarea class="composer-textarea" id="composerTextarea" aria-label="Follow-up message body">${esc(ui.composerDraft)}</textarea>
            <div class="composer-actions">
              <button type="button" class="btn btn-secondary btn-sm" id="copyDraftBtn">Copy text</button>
              <button type="button" class="btn btn-primary btn-sm" id="sendDraftBtn">Send via Handshake Inbox</button>
            </div>
          </div>
        </div>`;
    }

    // Response Window section
    let pulseSectionHtml = '';
    if (job.appliedDate && job.externalConfirmed) {
      pulseSectionHtml = `
        <div class="drawer-section">
          <div class="section-head">
            <h3 class="section-title">Response window</h3>
            <span class="source-tag source-sim">Simulated estimate</span>
          </div>
          <div class="pulse-meter-card">
            <div class="meter-top">
              <span class="meter-headline tabular">${job.followUpSentAt ? 'Follow-up sent' : overdue ? `Past typical window · Day ${elapsed}` : `Day ${elapsed} since applying`}</span>
              <span class="meter-range tabular">Typical: ${lo}–${hi} days</span>
            </div>
            <div class="meter-track" aria-hidden="true">
              <div class="meter-window" style="left:${winStartPct}%;width:${winWidthPct}%"></div>
              <div class="meter-fill ${overdue ? 'overdue' : ''}" style="width:${fillPct}%"></div>
            </div>
            <div class="meter-labels tabular">
              <span>Applied (${formatShortDate(job.appliedDate)})</span>
              <span>${lo}–${hi}d typical</span>
              <span>${scaleMax}d</span>
            </div>
            <div class="meter-note">
              ${job.followUpSentAt
                ? `You sent a simulated follow-up on ${formatDateTime(job.followUpSentAt)}. Check Inbox to view it.`
                : overdue
                  ? 'Most past student applicants heard back earlier than this. A brief, polite check-in is appropriate.'
                  : 'Still inside the employer’s normal response window—no need to nudge yet.'}
            </div>
          </div>
        </div>`;
    }

    // Withdraw control matching Handshake's real Pending + Direct-only rule
    let withdrawHtml = '';
    if (job.status === 'Applied') {
      if (job.canWithdrawInHandshake) {
        if (ui.confirmWithdrawId === job.id) {
          withdrawHtml = `
            <div class="callout danger" style="margin-bottom:0">
              <strong>Withdraw from ${esc(job.company)}?</strong>
              <span>Since this application is Handshake Direct and still Pending, you can remove it now.</span>
              <div style="display:flex;gap:8px;margin-top:4px">
                <button type="button" class="btn btn-danger-outline btn-sm" data-action="confirm-withdraw">Yes, withdraw</button>
                <button type="button" class="btn btn-secondary btn-sm" data-action="cancel-withdraw">Keep application</button>
              </div>
            </div>`;
        } else {
          withdrawHtml = `<button type="button" class="btn btn-danger-outline btn-sm" data-action="ask-withdraw">Withdraw application</button>`;
        }
      } else {
        withdrawHtml = `<div class="withdraw-hint">Submitted via <strong>${esc(job.channel)}</strong>. Handshake cannot withdraw external or ATS-synced applications — contact the employer directly to withdraw.</div>`;
      }
    }

    // Checklist items
    const checklistHtml = job.checklist.map(item => `
      <div class="check-row ${item.done ? 'done' : ''}">
        <input type="checkbox" id="chk-${esc(item.id)}" data-check-id="${esc(item.id)}" ${item.done ? 'checked' : ''} />
        <label class="check-text" for="chk-${esc(item.id)}">${esc(item.text)}</label>
        <button type="button" class="check-del" data-del-check="${esc(item.id)}" aria-label="Remove task">×</button>
      </div>`).join('');

    // Timeline items (newest first)
    const timelineHtml = [...job.timeline].reverse().map(ev => `
      <li class="timeline-item">
        <span class="tl-dot ${ev.source === 'personal' ? 'personal' : ''}" aria-hidden="true"></span>
        <div class="tl-title">
          <span>${esc(ev.title)}</span>
          <span class="source-tag ${ev.source === 'synced' ? 'source-synced' : 'source-personal'}">${ev.source === 'synced' ? 'Synced' : 'Self-tracked'}</span>
        </div>
        <div class="tl-date tabular">${formatDateTime(ev.date)}</div>
      </li>`).join('');

    document.getElementById('drawerBody').innerHTML = `
      <div class="drawer-hero">
        <span class="drawer-logo" style="background:${esc(job.brandBg)};color:${esc(job.brandFg)}" aria-hidden="true">${esc(job.monogram)}</span>
        <div style="min-width:0;flex:1">
          <h2 class="drawer-role" id="drawerRoleTitle">${esc(job.role)}</h2>
          <div class="drawer-company-line"><strong>${esc(job.company)}</strong> · ${esc(job.location)}</div>
          ${job.compensation ? `<div class="drawer-company-line" style="font-size:12.5px;margin-top:2px;color:var(--hs-ink-muted)">${esc(job.compensation)}</div>` : ''}
        </div>
      </div>

      <div class="drawer-badges">
        <span class="status-pill status-${esc(job.status)}">${esc(job.status)}</span>
        <span class="channel-pill">${esc(job.channel)}</span>
        <span class="channel-pill tabular">Ref: ${esc(job.jobRef)}</span>
      </div>

      ${calloutHtml}

      ${primaryActions ? `<div class="drawer-actions">${primaryActions}</div>` : ''}

      ${composerHtml}

      <!-- Submission Snapshot -->
      <div class="drawer-section">
        <div class="section-head">
          <h3 class="section-title">Submission snapshot</h3>
          <span class="source-tag source-synced">Synced + Personal</span>
        </div>
        <div class="snapshot-grid">
          <div>
            <div class="snap-label">${job.status === 'Saved' ? 'Deadline' : 'Applied date'}</div>
            <div class="snap-val tabular">${job.status === 'Saved' ? (job.deadlineDate ? formatShortDate(job.deadlineDate) : 'Open / rolling') : formatShortDate(job.appliedDate)}</div>
          </div>
          <div>
            <div class="snap-label">Last updated</div>
            <div class="snap-val tabular">${formatShortDate(job.updatedDate)} (${relativeUpdated(job.updatedDate)})</div>
          </div>
          <div class="snap-full">
            <div class="snap-label">Resume attached ${job.status === 'Saved' ? '(choose before applying)' : '(locked on submit)'}</div>
            ${job.status === 'Saved'
              ? `<select class="inline-select" id="drawerResumeSelect">${docOptions}</select>`
              : `<div class="snap-val">${esc(job.resume || 'Not recorded')}${job.coverLetter ? ` <span style="font-weight:400;color:var(--hs-ink-muted)">+ ${esc(job.coverLetter)}</span>` : ''}</div>`}
          </div>
          <div class="snap-full">
            <div class="snap-label">Your personal stage (goes beyond Handshake’s 5 statuses)</div>
            <select class="inline-select" id="drawerSubStageSelect">${stageOptions}</select>
          </div>
        </div>
      </div>

      ${pulseSectionHtml}

      <!-- Private Notes -->
      <div class="drawer-section">
        <div class="section-head">
          <h3 class="section-title">Private notes</h3>
          <span class="saved-indicator" id="notesSavedIndicator">Saved on device</span>
        </div>
        <textarea class="notes-textarea" id="drawerNotesInput" placeholder="Jot down recruiter takeaways, tech stack clues, or links you included...">${esc(job.notes || '')}</textarea>
      </div>

      <!-- Prep Checklist -->
      <div class="drawer-section">
        <div class="section-head">
          <h3 class="section-title">Next-step checklist</h3>
          <span class="source-tag source-personal tabular">${job.checklist.filter(c => c.done).length}/${job.checklist.length} done</span>
        </div>
        <div class="checklist">${checklistHtml || `<div style="font-size:12.5px;color:var(--hs-ink-muted);padding:4px 0">No tasks yet. Add a prep item or follow-up reminder.</div>`}</div>
        <form class="add-check-form" id="addCheckForm">
          <input type="text" class="add-check-input" id="addCheckInput" placeholder="Add a prep task..." aria-label="Add a prep task" />
          <button type="submit" class="btn btn-secondary btn-sm">Add</button>
        </form>
      </div>

      <!-- Activity Timeline -->
      <div class="drawer-section">
        <div class="section-head">
          <h3 class="section-title">Activity timeline</h3>
        </div>
        <ul class="timeline">${timelineHtml}</ul>
      </div>

      <!-- Linked Handshake Context -->
      <div class="drawer-section">
        <div class="section-head">
          <h3 class="section-title">Linked contacts &amp; events</h3>
          <span class="source-tag source-sim">Made-up data</span>
        </div>
        <div class="context-card">
          <span class="rec-avatar" style="background:${esc(job.recruiter.avatarBg)}" aria-hidden="true">${esc(initials(job.recruiter.name))}</span>
          <div style="min-width:0;flex:1">
            <div class="ctx-title">${esc(job.recruiter.name)}</div>
            <div class="ctx-sub">${esc(job.recruiter.title)} · ${esc(job.recruiter.email)}</div>
          </div>
        </div>
        ${job.linkedEvent ? `
          <div class="context-card">
            <span class="rec-avatar" style="background:var(--hs-lime);color:var(--hs-ink)" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
            </span>
            <div style="min-width:0;flex:1">
              <div class="ctx-title">${esc(job.linkedEvent.title)}</div>
              <div class="ctx-sub">${esc(job.linkedEvent.meta)} · ${formatShortDate(job.linkedEvent.date)}</div>
            </div>
          </div>` : ''}
      </div>

      ${withdrawHtml ? `<div class="drawer-section" style="margin-bottom:0">${withdrawHtml}</div>` : ''}
    `;

    bindDrawerEvents(job);
  }

  function bindDrawerEvents(job) {
    const body = document.getElementById('drawerBody');

    const resumeSel = body.querySelector('#drawerResumeSelect');
    if (resumeSel) {
      resumeSel.addEventListener('change', () => {
        job.resume = resumeSel.value;
        saveState();
        renderTracker();
        showToast(`Selected ${job.resume}`);
      });
    }

    const stageSel = body.querySelector('#drawerSubStageSelect');
    if (stageSel) {
      stageSel.addEventListener('change', () => {
        const nextStage = stageSel.value;
        job.subStage = nextStage;
        job.updatedDate = new Date().toISOString().slice(0, 10);
        if (['Online assessment', 'Recruiter screen', 'Technical interview', 'Final round'].includes(nextStage) && job.status === 'Applied') {
          job.status = 'Interviewing';
        } else if (nextStage === 'Offer received') {
          job.status = 'Hired';
        } else if (nextStage === 'Declined') {
          job.status = 'Declined';
        }
        job.timeline.push({
          date: new Date().toISOString(),
          title: `Updated personal stage to "${nextStage}"`,
          source: 'personal'
        });
        saveState();
        renderTracker();
        renderDrawer();
        showToast(`Stage updated to ${nextStage}`);
      });
    }

    const notesEl = body.querySelector('#drawerNotesInput');
    const savedInd = body.querySelector('#notesSavedIndicator');
    let noteTimer = null;
    notesEl.addEventListener('input', () => {
      savedInd.textContent = 'Saving...';
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => {
        job.notes = notesEl.value;
        saveState();
        savedInd.textContent = 'Saved on device';
        renderTracker();
      }, 280);
    });

    const addForm = body.querySelector('#addCheckForm');
    addForm.addEventListener('submit', e => {
      e.preventDefault();
      const input = body.querySelector('#addCheckInput');
      const text = input.value.trim();
      if (!text) return;
      job.checklist.push({ id: `c-${Date.now()}`, text, done: false });
      saveState();
      renderDrawer();
    });

    body.querySelectorAll('[data-check-id]').forEach(chk => {
      chk.addEventListener('change', () => {
        const item = job.checklist.find(c => c.id === chk.dataset.checkId);
        if (item) {
          item.done = chk.checked;
          saveState();
          renderDrawer();
        }
      });
    });

    body.querySelectorAll('[data-del-check]').forEach(btn => {
      btn.addEventListener('click', () => {
        job.checklist = job.checklist.filter(c => c.id !== btn.dataset.delCheck);
        saveState();
        renderDrawer();
      });
    });

    const composerArea = body.querySelector('#composerTextarea');
    if (composerArea) {
      composerArea.addEventListener('input', () => {
        ui.composerDraft = composerArea.value;
      });
    }

    body.querySelectorAll('[data-tone]').forEach(pill => {
      pill.addEventListener('click', () => {
        ui.composerTone = pill.dataset.tone;
        ui.composerDraft = buildFollowUpDraft(job, ui.composerTone);
        renderDrawer();
      });
    });

    const copyBtn = body.querySelector('#copyDraftBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(ui.composerDraft);
          showToast('Follow-up copied to clipboard');
        } catch (_) {
          showToast('Select text to copy manually');
        }
      });
    }

    const sendBtn = body.querySelector('#sendDraftBtn');
    if (sendBtn) {
      sendBtn.addEventListener('click', () => {
        const text = ui.composerDraft.trim();
        if (!text) return;
        const now = new Date().toISOString();
        job.followUpSentAt = now;
        job.updatedDate = now.slice(0, 10);
        job.timeline.push({
          date: now,
          title: `Sent follow-up to ${job.recruiter.name} (simulated)`,
          source: 'personal'
        });
        state.inbox.unshift({
          id: `msg-${Date.now()}`,
          from: STUDENT_PROFILE.name,
          company: job.company,
          role: job.role,
          jobId: job.id,
          subject: `Follow-up — ${job.role}`,
          preview: text.replace(/\n+/g, ' ').slice(0, 130) + '...',
          date: now,
          unread: false,
          direction: 'sent'
        });
        ui.composerOpen = false;
        saveState();
        renderTracker();
        renderDrawer();
        showToast('Follow-up logged to Inbox (simulated)');
      });
    }

    body.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const today = new Date().toISOString().slice(0, 10);
        if (action === 'toggle-composer') {
          ui.composerOpen = !ui.composerOpen;
          if (ui.composerOpen) {
            ui.composerTone = job.status === 'Interviewing' ? 'thankyou' : job.linkedEvent ? 'event' : 'checkin';
            ui.composerDraft = buildFollowUpDraft(job, ui.composerTone);
          }
          renderDrawer();
        } else if (action === 'mark-applied') {
          job.status = 'Applied';
          job.externalConfirmed = true;
          job.appliedDate = today;
          job.updatedDate = today;
          job.canWithdrawInHandshake = job.channel === 'Handshake Direct';
          job.timeline.push({ date: new Date().toISOString(), title: `Marked as applied (${job.resume || 'resume attached'})`, source: 'personal' });
          saveState();
          renderTracker();
          renderDrawer();
          showToast(`Moved ${job.company} to Applied`);
        } else if (action === 'move-interview') {
          job.status = 'Interviewing';
          job.subStage = 'Recruiter screen';
          job.updatedDate = today;
          job.timeline.push({ date: new Date().toISOString(), title: 'Moved to Interviewing (Recruiter screen)', source: 'personal' });
          saveState();
          renderTracker();
          renderDrawer();
          showToast(`Congrats — ${job.company} moved to Interviewing`);
        } else if (action === 'ask-withdraw') {
          ui.confirmWithdrawId = job.id;
          renderDrawer();
        } else if (action === 'cancel-withdraw') {
          ui.confirmWithdrawId = null;
          renderDrawer();
        } else if (action === 'confirm-withdraw') {
          const name = job.company;
          state.jobs = state.jobs.filter(j => j.id !== job.id);
          saveState();
          closeDrawer();
          showToast(`Withdrew application from ${name}`);
        }
      });
    });

    body.querySelectorAll('[data-confirm-yes]').forEach(btn => {
      btn.addEventListener('click', () => confirmExternal(btn.dataset.confirmYes, true));
    });
    body.querySelectorAll('[data-confirm-no]').forEach(btn => {
      btn.addEventListener('click', () => confirmExternal(btn.dataset.confirmNo, false));
    });
  }

  function confirmExternal(jobId, submitted) {
    const job = state.jobs.find(j => j.id === jobId);
    if (!job) return;
    const today = new Date().toISOString().slice(0, 10);
    if (submitted) {
      job.externalConfirmed = true;
      job.appliedDate = today;
      job.updatedDate = today;
      job.timeline.push({ date: new Date().toISOString(), title: `Confirmed external submission (${job.channel})`, source: 'personal' });
      showToast(`Confirmed ${job.company} — response tracking started`);
    } else {
      job.status = 'Saved';
      job.externalConfirmed = true;
      job.appliedDate = null;
      job.updatedDate = today;
      job.timeline.push({ date: new Date().toISOString(), title: 'Moved back to Saved (not submitted yet)', source: 'personal' });
      showToast(`${job.company} moved back to Saved`);
    }
    saveState();
    renderTracker();
    if (ui.selectedId === jobId) renderDrawer();
  }

  // ---------- Render: Inbox ----------
  function renderInbox() {
    document.getElementById('inboxTotalPill').textContent = `${state.inbox.length} message${state.inbox.length === 1 ? '' : 's'}`;
    const list = document.getElementById('inboxList');
    list.innerHTML = state.inbox.map(msg => `
      <button type="button" class="inbox-item ${msg.unread ? 'unread' : ''}" data-inbox-job="${esc(msg.jobId || '')}">
        <div style="min-width:0;flex:1">
          <div class="inbox-from">
            <span>${msg.direction === 'sent' ? `To: ${esc(msg.company)} Recruiting` : esc(msg.from)}</span>
            <span class="channel-pill" style="padding:2px 7px;font-size:11px">${msg.direction === 'sent' ? 'Sent' : esc(msg.company)}</span>
          </div>
          <div class="inbox-subj">${esc(msg.subject)}</div>
          <div class="inbox-prev">${esc(msg.preview)}</div>
        </div>
        <div class="inbox-date tabular">${formatShortDate(msg.date)}</div>
      </button>`).join('');
  }

  // ---------- CSV Export ----------
  function exportCsv() {
    const rows = getFilteredJobs();
    const header = ['Company', 'Role', 'Status', 'Personal Stage', 'Channel', 'Location', 'Date Updated', 'Applied Date', 'Deadline', 'Resume', 'Notes'];
    const escapeCell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [
      header.map(escapeCell).join(','),
      ...rows.map(j => [j.company, j.role, j.status, j.subStage, j.channel, j.location, j.updatedDate, j.appliedDate || '', j.deadlineDate || '', j.resume || '', j.notes || ''].map(escapeCell).join(','))
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'handshake-my-jobs-export.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} jobs to CSV`);
  }

  // ---------- Add External Job Modal ----------
  function openAddModal() {
    const select = document.getElementById('newResume');
    select.innerHTML = STUDENT_PROFILE.documents
      .filter(d => d.toLowerCase().includes('resume'))
      .map(d => `<option value="${esc(d)}">${esc(d)}</option>`).join('');
    document.getElementById('newDate').value = new Date().toISOString().slice(0, 10);
    document.getElementById('addModalBackdrop').hidden = false;
    document.getElementById('newCompany').focus();
  }

  function closeAddModal() {
    document.getElementById('addModalBackdrop').hidden = true;
    document.getElementById('addJobForm').reset();
  }

  // ---------- Mobile Sidebar ----------
  function openMobileSidebar() {
    document.getElementById('sidebar').classList.add('mobile-open');
    document.getElementById('sidebarScrim').classList.add('open');
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('mobile-open');
    document.getElementById('sidebarScrim').classList.remove('open');
  }

  // ---------- Clear All Filters ----------
  function clearFilters() {
    ui.stage = 'All';
    ui.search = '';
    ui.chips.clear();
    document.getElementById('searchInput').value = '';
    renderTracker();
  }

  // ---------- Event Delegation ----------
  function initEvents() {
    // Sidebar & nav switching
    document.addEventListener('click', e => {
      const viewBtn = e.target.closest('[data-view]');
      if (viewBtn) {
        const v = viewBtn.dataset.view;
        if (v === 'my-jobs' || v === 'inbox') {
          setView(v);
        } else {
          setView('stub', v.charAt(0).toUpperCase() + v.slice(1).replace('-', ' '));
        }
        return;
      }

      // Close demo menu when clicking outside
      const demoWrap = e.target.closest('.demo-menu-wrap');
      if (!demoWrap) {
        document.getElementById('demoPopover').hidden = true;
        document.getElementById('demoMenuBtn').setAttribute('aria-expanded', 'false');
      }

      // Attention chips
      const attnBtn = e.target.closest('[data-attn]');
      if (attnBtn) {
        const key = attnBtn.dataset.attn;
        if (ui.chips.has(key)) ui.chips.delete(key);
        else {
          ui.chips.clear();
          ui.stage = 'All';
          ui.chips.add(key);
        }
        renderTracker();
        return;
      }

      if (e.target.id === 'clearAllFiltersBtn' || e.target.id === 'emptyClearFiltersBtn') {
        clearFilters();
        return;
      }

      if (e.target.id === 'retryLoadBtn' || e.target.id === 'emptyResetDemoBtn') {
        setDemoMode('normal');
        return;
      }

      if (e.target.id === 'emptyAddJobBtn') {
        openAddModal();
        return;
      }

      // Stage tabs
      const tabBtn = e.target.closest('[data-stage]');
      if (tabBtn) {
        ui.stage = tabBtn.dataset.stage;
        renderTracker();
        return;
      }

      // Quick filter chips
      const chipBtn = e.target.closest('[data-chip]');
      if (chipBtn) {
        const key = chipBtn.dataset.chip;
        if (ui.chips.has(key)) ui.chips.delete(key);
        else ui.chips.add(key);
        renderTracker();
        return;
      }

      // Column sorting
      const sortBtn = e.target.closest('[data-sort]');
      if (sortBtn) {
        const key = sortBtn.dataset.sort;
        if (ui.sortKey === key) ui.sortDir = ui.sortDir === 'asc' ? 'desc' : 'asc';
        else {
          ui.sortKey = key;
          ui.sortDir = key === 'updatedDate' ? 'desc' : 'asc';
        }
        renderTracker();
        return;
      }

      // Inline external confirmation in table
      const yesBtn = e.target.closest('tr [data-confirm-yes]');
      if (yesBtn) {
        e.stopPropagation();
        confirmExternal(yesBtn.dataset.confirmYes, true);
        return;
      }
      const noBtn = e.target.closest('tr [data-confirm-no]');
      if (noBtn) {
        e.stopPropagation();
        confirmExternal(noBtn.dataset.confirmNo, false);
        return;
      }

      // Clicking a job row or mobile card
      const row = e.target.closest('[data-job-id]');
      if (row && !e.target.closest('[data-stop-row]')) {
        openDrawer(row.dataset.jobId);
        return;
      }

      // Inbox item opens related job drawer
      const inboxItem = e.target.closest('[data-inbox-job]');
      if (inboxItem && inboxItem.dataset.inboxJob) {
        setView('my-jobs');
        openDrawer(inboxItem.dataset.inboxJob);
      }
    });

    // Search input
    document.getElementById('searchInput').addEventListener('input', e => {
      ui.search = e.target.value;
      renderTracker();
    });

    // Header actions
    document.getElementById('exportCsvBtn').addEventListener('click', exportCsv);
    document.getElementById('addExternalBtn').addEventListener('click', openAddModal);
    document.getElementById('notifBellBtn').addEventListener('click', () => setView('inbox'));

    // Mobile menu
    document.getElementById('mobileMenuBtn').addEventListener('click', openMobileSidebar);
    document.getElementById('sidebarScrim').addEventListener('click', closeMobileSidebar);

    // Demo view menu
    const demoBtn = document.getElementById('demoMenuBtn');
    const demoPopover = document.getElementById('demoPopover');
    demoBtn.addEventListener('click', () => {
      const nextHidden = !demoPopover.hidden;
      demoPopover.hidden = nextHidden;
      demoBtn.setAttribute('aria-expanded', String(!nextHidden));
    });

    demoPopover.querySelectorAll('[data-state]').forEach(opt => {
      opt.addEventListener('click', () => {
        setDemoMode(opt.dataset.state);
        demoPopover.hidden = true;
        demoBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.getElementById('resetDataBtn').addEventListener('click', () => {
      state = cloneSeed();
      saveState();
      closeDrawer();
      setDemoMode('normal');
      clearFilters();
      demoPopover.hidden = true;
      showToast('Sample data reset');
    });

    // Drawer controls
    document.getElementById('drawerCloseBtn').addEventListener('click', closeDrawer);
    document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);
    document.getElementById('drawerPrevBtn').addEventListener('click', () => stepDrawer(-1));
    document.getElementById('drawerNextBtn').addEventListener('click', () => stepDrawer(1));

    // Modal controls
    document.getElementById('addModalCloseBtn').addEventListener('click', closeAddModal);
    document.getElementById('addModalCancelBtn').addEventListener('click', closeAddModal);
    document.getElementById('addModalBackdrop').addEventListener('click', e => {
      if (e.target.id === 'addModalBackdrop') closeAddModal();
    });

    document.getElementById('addJobForm').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const company = String(fd.get('company')).trim();
      const role = String(fd.get('role')).trim();
      const location = String(fd.get('location')).trim();
      const channel = String(fd.get('channel'));
      const status = String(fd.get('status'));
      const dateVal = String(fd.get('date')) || new Date().toISOString().slice(0, 10);
      const resume = String(fd.get('resume'));
      const notes = String(fd.get('notes')).trim();

      const palette = ['#0B5D69', '#14151C', '#3730A3', '#0F766E', '#9A3412', '#1D4ED8'];
      const color = palette[Math.floor(Math.random() * palette.length)];

      const newJob = {
        id: `app-${Date.now()}`,
        company,
        monogram: initials(company),
        brandBg: color,
        brandFg: '#FFFFFF',
        role,
        location,
        compensation: '',
        status,
        subStage: status === 'Interviewing' ? 'Recruiter screen' : 'Waiting for review',
        channel,
        externalConfirmed: true,
        canWithdrawInHandshake: false,
        jobRef: `EXT-${String(Math.floor(100000 + Math.random() * 900000))}`,
        appliedDate: status === 'Saved' ? null : dateVal,
        updatedDate: new Date().toISOString().slice(0, 10),
        deadlineDate: status === 'Saved' ? dateVal : null,
        typicalResponseDays: [7, 14],
        resume,
        coverLetter: null,
        recruiter: {
          name: `${company} Recruiting Team`,
          title: 'External Application',
          email: `careers@${company.toLowerCase().replace(/[^a-z0-9]/g, '')}-demo.example.com`,
          avatarBg: color
        },
        nextInterview: null,
        linkedEvent: null,
        followUpSentAt: null,
        notes,
        checklist: [],
        timeline: [
          { date: new Date().toISOString(), title: `Added manually from ${channel}`, source: 'personal' }
        ]
      };

      state.jobs.unshift(newJob);
      saveState();
      closeAddModal();
      setDemoMode('normal');
      setView('my-jobs');
      renderTracker();
      openDrawer(newJob.id);
      showToast(`Added ${company} to My jobs`);
    });

    // Keyboard shortcuts (/, Esc, Enter on row, ArrowUp/ArrowDown in drawer)
    document.addEventListener('keydown', e => {
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (e.key === 'Escape') {
        if (!document.getElementById('addModalBackdrop').hidden) closeAddModal();
        else if (ui.selectedId) closeDrawer();
        return;
      }
      if (e.key === '/' && !inInput && ui.view === 'my-jobs') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
        return;
      }
      if (ui.selectedId && !inInput) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          stepDrawer(1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          stepDrawer(-1);
        }
      }
      if (e.key === 'Enter' && document.activeElement?.matches('tr[data-job-id]')) {
        openDrawer(document.activeElement.dataset.jobId);
      }
    });
  }

  function setDemoMode(mode) {
    ui.demoMode = mode;
    document.querySelectorAll('#demoPopover [data-state]').forEach(opt => {
      const active = opt.dataset.state === mode;
      opt.classList.toggle('active', active);
      opt.lastElementChild.textContent = active ? '✓' : '';
    });
    if (mode !== 'normal' && ui.selectedId) closeDrawer();
    renderTracker();
  }

  // ---------- Boot ----------
  initEvents();
  renderTracker();
  renderInbox();
})();
