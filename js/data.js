/**
 * Handshake Student Prototype — Made-up Seed Data
 *
 * All people, emails, recruiter names, events, messages, application IDs,
 * and response-window estimates in this file are completely invented.
 * Real company names are used only for realistic job listing context.
 *
 * Relative dates are generated from the current date so deadlines and
 * follow-up nudges stay accurate whenever a reviewer opens the link.
 */

(function () {
  const MS_PER_DAY = 24 * 60 * 60 * 1000;

  function daysFromNow(offsetDays) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    return new Date(d.getTime() + offsetDays * MS_PER_DAY).toISOString().slice(0, 10);
  }

  function isoDaysAgo(offsetDays, timeStr = '14:20') {
    const d = new Date();
    const target = new Date(d.getTime() - offsetDays * MS_PER_DAY);
    const yyyy = target.getFullYear();
    const mm = String(target.getMonth() + 1).padStart(2, '0');
    const dd = String(target.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}T${timeStr}`;
  }

  const STUDENT_PROFILE = {
    name: 'Maya Chen',
    initials: 'MC',
    school: 'Pacific State University',
    major: 'B.S. Computer Science',
    gradYear: 'Class of 2027',
    email: 'maya.chen@pacificstate.example.edu',
    documents: [
      'Maya_Chen_SWE_Resume_v3.pdf',
      'Maya_Chen_Frontend_Resume_v2.pdf',
      'Maya_Chen_Product_Eng_Resume.pdf',
      'Cover_Letter_General_2027.pdf',
      'Cover_Letter_Figma_DesignEng.pdf',
      'Cover_Letter_Duolingo_SWE.pdf'
    ]
  };

  const STAGE_OPTIONS = [
    'Waiting for review',
    'Application viewed',
    'Online assessment',
    'Recruiter screen',
    'Technical interview',
    'Final round',
    'Offer received',
    'Declined'
  ];

  const SEED_JOBS = [
    {
      id: 'app-101',
      company: 'Stripe',
      monogram: 'S',
      brandBg: '#635BFF',
      brandFg: '#FFFFFF',
      role: 'Software Engineering Intern (Summer 2027)',
      location: 'San Francisco, CA · Hybrid',
      compensation: '$56 / hr + housing stipend',
      status: 'Interviewing',
      subStage: 'Technical interview',
      channel: 'Greenhouse ATS',
      externalConfirmed: true,
      canWithdrawInHandshake: false,
      jobRef: 'HS-8841920',
      appliedDate: daysFromNow(-16),
      updatedDate: daysFromNow(-2),
      deadlineDate: null,
      typicalResponseDays: [5, 10],
      resume: 'Maya_Chen_SWE_Resume_v3.pdf',
      coverLetter: null,
      recruiter: {
        name: 'Devon Patel',
        title: 'University Recruiting Coordinator',
        email: 'd.patel@stripe-demo.example.com',
        avatarBg: '#1F2937'
      },
      nextInterview: {
        label: 'Technical screen (60 min)',
        date: daysFromNow(4),
        time: '1:30 PM PT'
      },
      linkedEvent: {
        title: 'Stripe Early Career Tech Talk',
        meta: 'Attended · Virtual session',
        date: daysFromNow(-24)
      },
      followUpSentAt: null,
      notes: 'Reviewer emphasized clean API design and walking through edge cases aloud. Re-read notes on idempotency keys and pagination before the coding round.',
      checklist: [
        { id: 'c1', text: 'Review REST pagination & retry edge cases', done: true },
        { id: 'c2', text: 'Run mock 45-min coding screen with Sam', done: false },
        { id: 'c3', text: 'Prepare 2 questions about payments infra team', done: false }
      ],
      timeline: [
        { date: isoDaysAgo(16, '10:15'), title: 'Application submitted via Greenhouse', source: 'synced' },
        { date: isoDaysAgo(11, '16:40'), title: 'Completed HackerRank assessment (60 min)', source: 'personal' },
        { date: isoDaysAgo(6, '09:30'), title: 'Status moved to Interviewing', source: 'synced' },
        { date: isoDaysAgo(2, '13:05'), title: 'Scheduled Technical screen with eng panel', source: 'personal' }
      ]
    },
    {
      id: 'app-102',
      company: 'Figma',
      monogram: 'F',
      brandBg: '#14151C',
      brandFg: '#FFFFFF',
      role: 'Design Engineering Intern',
      location: 'San Francisco, CA · On-site',
      compensation: '$52 / hr',
      status: 'Applied',
      subStage: 'Waiting for review',
      channel: 'Handshake Direct',
      externalConfirmed: true,
      canWithdrawInHandshake: true,
      jobRef: 'HS-8854012',
      appliedDate: daysFromNow(-15),
      updatedDate: daysFromNow(-15),
      deadlineDate: daysFromNow(5),
      typicalResponseDays: [5, 9],
      resume: 'Maya_Chen_Frontend_Resume_v2.pdf',
      coverLetter: 'Cover_Letter_Figma_DesignEng.pdf',
      recruiter: {
        name: 'Elena Morales',
        title: 'Campus Recruiter, Design & Eng',
        email: 'e.morales@figma-demo.example.com',
        avatarBg: '#0F5C66'
      },
      nextInterview: null,
      linkedEvent: {
        title: 'Fall Design + Code Portfolio Night',
        meta: 'Met recruiter at booth #14',
        date: daysFromNow(-19)
      },
      followUpSentAt: null,
      notes: 'Chatted with Elena about the campus canvas accessibility project. Worth sending a short, polite note referencing our conversation now that it has been two weeks.',
      checklist: [
        { id: 'c4', text: 'Verify live portfolio link works without login', done: true },
        { id: 'c5', text: 'Send polite follow-up note to Elena', done: false }
      ],
      timeline: [
        { date: isoDaysAgo(15, '19:02'), title: 'Applied directly in Handshake', source: 'synced' },
        { date: isoDaysAgo(15, '19:02'), title: 'Attached Maya_Chen_Frontend_Resume_v2.pdf', source: 'synced' }
      ]
    },
    {
      id: 'app-103',
      company: 'Datadog',
      monogram: 'D',
      brandBg: '#632CA6',
      brandFg: '#FFFFFF',
      role: 'Software Engineering Intern — Observability',
      location: 'New York, NY · Hybrid',
      compensation: '$54 / hr',
      status: 'Saved',
      subStage: 'Waiting for review',
      channel: 'Handshake Direct',
      externalConfirmed: true,
      canWithdrawInHandshake: false,
      jobRef: 'HS-8901234',
      appliedDate: null,
      updatedDate: daysFromNow(-4),
      deadlineDate: daysFromNow(2),
      typicalResponseDays: [6, 12],
      resume: 'Maya_Chen_SWE_Resume_v3.pdf',
      coverLetter: null,
      recruiter: {
        name: 'Jordan Brooks',
        title: 'Technical Recruiter, Early Talent',
        email: 'j.brooks@datadog-demo.example.com',
        avatarBg: '#4C1D95'
      },
      nextInterview: null,
      linkedEvent: null,
      followUpSentAt: null,
      notes: 'Strong match for Go/Python coursework. Swap bullet #2 on resume to highlight the metrics dashboard latency improvement before submitting.',
      checklist: [
        { id: 'c6', text: 'Tailor project bullet for telemetry metrics', done: false },
        { id: 'c7', text: 'Submit Handshake Direct application before deadline', done: false }
      ],
      timeline: [
        { date: isoDaysAgo(4, '11:48'), title: 'Saved from Jobs search', source: 'synced' }
      ]
    },
    {
      id: 'app-104',
      company: 'Notion',
      monogram: 'N',
      brandBg: '#191919',
      brandFg: '#FFFFFF',
      role: 'Product Engineering Intern',
      location: 'San Francisco, CA · On-site',
      compensation: '$55 / hr',
      status: 'Applied',
      subStage: 'Waiting for review',
      channel: 'Workday External',
      externalConfirmed: false,
      canWithdrawInHandshake: false,
      jobRef: 'HS-8897710',
      appliedDate: daysFromNow(-3),
      updatedDate: daysFromNow(-3),
      deadlineDate: daysFromNow(9),
      typicalResponseDays: [7, 14],
      resume: 'Maya_Chen_Product_Eng_Resume.pdf',
      coverLetter: null,
      recruiter: {
        name: 'Hannah Park',
        title: 'University Recruiting Lead',
        email: 'h.park@notion-demo.example.com',
        avatarBg: '#374151'
      },
      nextInterview: null,
      linkedEvent: null,
      followUpSentAt: null,
      notes: 'Clicked "Apply Externally" from class laptop and might not have finished the last Workday confirmation screen. Double-check confirmation email!',
      checklist: [
        { id: 'c8', text: 'Check email inbox for Workday receipt', done: false }
      ],
      timeline: [
        { date: isoDaysAgo(3, '21:14'), title: 'Clicked Apply Externally (awaiting confirmation)', source: 'synced' }
      ]
    },
    {
      id: 'app-105',
      company: 'Duolingo',
      monogram: 'Du',
      brandBg: '#58CC02',
      brandFg: '#14151C',
      role: 'Software Engineering Intern — Core Learning',
      location: 'Pittsburgh, PA · On-site',
      compensation: '$49 / hr + housing',
      status: 'Applied',
      subStage: 'Application viewed',
      channel: 'Handshake Direct',
      externalConfirmed: true,
      canWithdrawInHandshake: true,
      jobRef: 'HS-8862145',
      appliedDate: daysFromNow(-12),
      updatedDate: daysFromNow(-6),
      deadlineDate: null,
      typicalResponseDays: [4, 8],
      resume: 'Maya_Chen_SWE_Resume_v3.pdf',
      coverLetter: 'Cover_Letter_Duolingo_SWE.pdf',
      recruiter: {
        name: 'Caleb Nguyen',
        title: 'Campus Recruiting Partner',
        email: 'c.nguyen@duolingo-demo.example.com',
        avatarBg: '#166534'
      },
      nextInterview: null,
      linkedEvent: {
        title: 'Duolingo Campus Coffee Chats',
        meta: 'RSVP confirmed · Student Union 204',
        date: daysFromNow(-14)
      },
      followUpSentAt: null,
      notes: 'Recruiter viewed application 6 days ago after coffee chats. Typical response window has passed — a friendly check-in makes sense.',
      checklist: [
        { id: 'c9', text: 'Reference coffee chat takeaway in follow-up', done: false }
      ],
      timeline: [
        { date: isoDaysAgo(12, '15:10'), title: 'Applied directly in Handshake', source: 'synced' },
        { date: isoDaysAgo(6, '11:25'), title: 'Recruiter viewed your application', source: 'synced' }
      ]
    },
    {
      id: 'app-106',
      company: 'Cloudflare',
      monogram: 'CF',
      brandBg: '#F38020',
      brandFg: '#FFFFFF',
      role: 'Systems Engineering Intern',
      location: 'Austin, TX · Hybrid',
      compensation: '$47 / hr',
      status: 'Saved',
      subStage: 'Waiting for review',
      channel: 'Handshake Direct',
      externalConfirmed: true,
      canWithdrawInHandshake: false,
      jobRef: 'HS-8904811',
      appliedDate: null,
      updatedDate: daysFromNow(-1),
      deadlineDate: daysFromNow(3),
      typicalResponseDays: [7, 12],
      resume: 'Maya_Chen_SWE_Resume_v3.pdf',
      coverLetter: null,
      recruiter: {
        name: 'Priya Raman',
        title: 'Early Talent Recruiter',
        email: 'p.raman@cloudflare-demo.example.com',
        avatarBg: '#9A3412'
      },
      nextInterview: null,
      linkedEvent: null,
      followUpSentAt: null,
      notes: 'Closing in 3 days! Make sure networking lab project is listed clearly under Experience/Projects.',
      checklist: [
        { id: 'c10', text: 'Add HTTP caching lab link to resume', done: false }
      ],
      timeline: [
        { date: isoDaysAgo(1, '09:42'), title: 'Saved from Jobs search', source: 'synced' }
      ]
    },
    {
      id: 'app-107',
      company: 'Plaid',
      monogram: 'P',
      brandBg: '#111111',
      brandFg: '#7AF3FF',
      role: 'Backend Engineering Intern',
      location: 'San Francisco, CA · Hybrid',
      compensation: '$53 / hr',
      status: 'Applied',
      subStage: 'Online assessment',
      channel: 'Greenhouse ATS',
      externalConfirmed: true,
      canWithdrawInHandshake: false,
      jobRef: 'HS-8829403',
      appliedDate: daysFromNow(-19),
      updatedDate: daysFromNow(-9),
      deadlineDate: null,
      typicalResponseDays: [6, 11],
      resume: 'Maya_Chen_SWE_Resume_v3.pdf',
      coverLetter: null,
      recruiter: {
        name: 'Omar Hassan',
        title: 'University Recruiter',
        email: 'o.hassan@plaid-demo.example.com',
        avatarBg: '#1E293B'
      },
      nextInterview: null,
      linkedEvent: null,
      followUpSentAt: null,
      notes: 'Completed the automated coding assessment 9 days ago. Waiting on next steps — good candidate for a brief check-in.',
      checklist: [
        { id: 'c11', text: 'Send status inquiry after OA submission', done: false }
      ],
      timeline: [
        { date: isoDaysAgo(19, '18:05'), title: 'Application submitted via Greenhouse', source: 'synced' },
        { date: isoDaysAgo(9, '20:15'), title: 'Finished online assessment (passed test cases)', source: 'personal' }
      ]
    },
    {
      id: 'app-108',
      company: 'GitHub',
      monogram: 'GH',
      brandBg: '#24292F',
      brandFg: '#FFFFFF',
      role: 'Software Engineer Intern — Developer Experience',
      location: 'Remote (US)',
      compensation: '$51 / hr',
      status: 'Interviewing',
      subStage: 'Recruiter screen',
      channel: 'Handshake Direct',
      externalConfirmed: true,
      canWithdrawInHandshake: false,
      jobRef: 'HS-8810390',
      appliedDate: daysFromNow(-14),
      updatedDate: daysFromNow(-1),
      deadlineDate: null,
      typicalResponseDays: [4, 7],
      resume: 'Maya_Chen_SWE_Resume_v3.pdf',
      coverLetter: 'Cover_Letter_General_2027.pdf',
      recruiter: {
        name: 'Samira Ali',
        title: 'Emerging Talent Specialist',
        email: 's.ali@github-demo.example.com',
        avatarBg: '#0F766E'
      },
      nextInterview: {
        label: 'Recruiter intro chat (30 min)',
        date: daysFromNow(2),
        time: '10:00 AM PT'
      },
      linkedEvent: {
        title: 'Open Source Career Panel',
        meta: 'Watched live · Q&A participant',
        date: daysFromNow(-18)
      },
      followUpSentAt: null,
      notes: 'Mention my open-source CLI formatter PRs and accessibility fixes. Keep intro pitch under 90 seconds.',
      checklist: [
        { id: 'c12', text: 'Draft 90-second intro focused on DX tools', done: true },
        { id: 'c13', text: 'Test Zoom audio & screen share', done: false }
      ],
      timeline: [
        { date: isoDaysAgo(14, '12:30'), title: 'Applied directly in Handshake', source: 'synced' },
        { date: isoDaysAgo(5, '14:15'), title: 'Status moved to Interviewing', source: 'synced' },
        { date: isoDaysAgo(1, '16:20'), title: 'Booked 30-min recruiter chat', source: 'personal' }
      ]
    },
    {
      id: 'app-109',
      company: 'Linear',
      monogram: 'L',
      brandBg: '#5E6AD2',
      brandFg: '#FFFFFF',
      role: 'Frontend Engineering Intern',
      location: 'Remote (US)',
      compensation: '$50 / hr',
      status: 'Applied',
      subStage: 'Waiting for review',
      channel: 'Handshake Direct',
      externalConfirmed: true,
      canWithdrawInHandshake: true,
      jobRef: 'HS-8900119',
      appliedDate: daysFromNow(-4),
      updatedDate: daysFromNow(-4),
      deadlineDate: null,
      typicalResponseDays: [5, 10],
      resume: 'Maya_Chen_Frontend_Resume_v2.pdf',
      coverLetter: null,
      recruiter: {
        name: 'Tessa Lind',
        title: 'Talent Partner',
        email: 't.lind@linear-demo.example.com',
        avatarBg: '#4338CA'
      },
      nextInterview: null,
      linkedEvent: null,
      followUpSentAt: null,
      notes: 'Included link to keyboard-navigable task prototype. Still well inside normal review window.',
      checklist: [],
      timeline: [
        { date: isoDaysAgo(4, '17:50'), title: 'Applied directly in Handshake', source: 'synced' }
      ]
    },
    {
      id: 'app-110',
      company: 'Atlassian',
      monogram: 'A',
      brandBg: '#0052CC',
      brandFg: '#FFFFFF',
      role: 'Software Engineering Intern',
      location: 'Seattle, WA · Hybrid',
      compensation: '$48 / hr',
      status: 'Saved',
      subStage: 'Waiting for review',
      channel: 'iCIMS Sync',
      externalConfirmed: true,
      canWithdrawInHandshake: false,
      jobRef: 'HS-8910022',
      appliedDate: null,
      updatedDate: daysFromNow(-2),
      deadlineDate: daysFromNow(14),
      typicalResponseDays: [8, 15],
      resume: 'Maya_Chen_SWE_Resume_v3.pdf',
      coverLetter: null,
      recruiter: {
        name: 'University Recruiting Team',
        title: 'Early Careers',
        email: 'campus@atlassian-demo.example.com',
        avatarBg: '#1D4ED8'
      },
      nextInterview: null,
      linkedEvent: null,
      followUpSentAt: null,
      notes: 'Good backup option for Seattle location. Ask Career Center advisor to review resume before applying.',
      checklist: [
        { id: 'c14', text: 'Ask advisor for quick resume scan', done: false }
      ],
      timeline: [
        { date: isoDaysAgo(2, '13:18'), title: 'Saved from Jobs search', source: 'synced' }
      ]
    },
    {
      id: 'app-111',
      company: 'Rippling',
      monogram: 'R',
      brandBg: '#FEB913',
      brandFg: '#14151C',
      role: 'Product Management Intern',
      location: 'San Francisco, CA · On-site',
      compensation: '$46 / hr',
      status: 'Declined',
      subStage: 'Declined',
      channel: 'Handshake Direct',
      externalConfirmed: true,
      canWithdrawInHandshake: false,
      jobRef: 'HS-8782231',
      appliedDate: daysFromNow(-28),
      updatedDate: daysFromNow(-10),
      deadlineDate: null,
      typicalResponseDays: [7, 14],
      resume: 'Maya_Chen_Product_Eng_Resume.pdf',
      coverLetter: 'Cover_Letter_General_2027.pdf',
      recruiter: {
        name: 'Noah Rivera',
        title: 'Campus Recruiter',
        email: 'n.rivera@rippling-demo.example.com',
        avatarBg: '#92400E'
      },
      nextInterview: null,
      linkedEvent: null,
      followUpSentAt: null,
      notes: 'Note for next cycle: role leaned heavily toward prior B2B SaaS internship experience. Focus remaining applications on SWE & Frontend roles.',
      checklist: [],
      timeline: [
        { date: isoDaysAgo(28, '11:00'), title: 'Applied directly in Handshake', source: 'synced' },
        { date: isoDaysAgo(10, '09:05'), title: 'Status moved to Declined', source: 'synced' }
      ]
    },
    {
      id: 'app-112',
      company: 'Adobe',
      monogram: 'Ad',
      brandBg: '#FA0F00',
      brandFg: '#FFFFFF',
      role: 'UI Engineering Intern — Creative Cloud',
      location: 'San Jose, CA · Hybrid',
      compensation: '$50 / hr',
      status: 'Hired',
      subStage: 'Offer received',
      channel: 'Handshake Direct',
      externalConfirmed: true,
      canWithdrawInHandshake: false,
      jobRef: 'HS-8720091',
      appliedDate: daysFromNow(-42),
      updatedDate: daysFromNow(-5),
      deadlineDate: null,
      typicalResponseDays: [6, 12],
      resume: 'Maya_Chen_Frontend_Resume_v2.pdf',
      coverLetter: 'Cover_Letter_General_2027.pdf',
      recruiter: {
        name: 'Rachel Kim',
        title: 'University Relations Manager',
        email: 'r.kim@adobe-demo.example.com',
        avatarBg: '#991B1B'
      },
      nextInterview: null,
      linkedEvent: {
        title: 'Pacific State STEM Career Fair',
        meta: 'In-person · Booth #42',
        date: daysFromNow(-45)
      },
      followUpSentAt: isoDaysAgo(7, '10:30'),
      notes: 'Return/spring co-op offer confirmed! Offer decision deadline is next month — keep track of onboarding checklist from Career Center.',
      checklist: [
        { id: 'c15', text: 'Download offer packet PDF for records', done: true },
        { id: 'c16', text: 'Submit CPT/credit check question to advisor', done: false }
      ],
      timeline: [
        { date: isoDaysAgo(42, '16:20'), title: 'Applied directly in Handshake', source: 'synced' },
        { date: isoDaysAgo(27, '10:00'), title: 'Completed recruiter screen', source: 'personal' },
        { date: isoDaysAgo(16, '14:00'), title: 'Final panel interview', source: 'personal' },
        { date: isoDaysAgo(7, '10:30'), title: 'Sent thank-you follow-up note', source: 'personal' },
        { date: isoDaysAgo(5, '15:45'), title: 'Status moved to Hired', source: 'synced' }
      ]
    },
    {
      id: 'app-113',
      company: 'Spotify',
      monogram: 'Sp',
      brandBg: '#1DB954',
      brandFg: '#14151C',
      role: 'Data Engineering Intern',
      location: 'New York, NY · Hybrid',
      compensation: '$48 / hr',
      status: 'Applied',
      subStage: 'Waiting for review',
      channel: 'Workday External',
      externalConfirmed: true,
      canWithdrawInHandshake: false,
      jobRef: 'HS-8884301',
      appliedDate: daysFromNow(-6),
      updatedDate: daysFromNow(-6),
      deadlineDate: null,
      typicalResponseDays: [7, 14],
      resume: 'Maya_Chen_SWE_Resume_v3.pdf',
      coverLetter: null,
      recruiter: {
        name: 'Marcus Bell',
        title: 'Early Career Recruiter',
        email: 'm.bell@spotify-demo.example.com',
        avatarBg: '#14532D'
      },
      nextInterview: null,
      linkedEvent: null,
      followUpSentAt: null,
      notes: 'Applied through external Workday portal and verified confirmation email.',
      checklist: [],
      timeline: [
        { date: isoDaysAgo(6, '14:40'), title: 'Confirmed external Workday submission', source: 'personal' }
      ]
    },
    {
      id: 'app-114',
      company: 'Canva',
      monogram: 'C',
      brandBg: '#00C4CC',
      brandFg: '#14151C',
      role: 'Frontend Platform Intern',
      location: 'Austin, TX · Hybrid',
      compensation: '$45 / hr',
      status: 'Saved',
      subStage: 'Waiting for review',
      channel: 'Handshake Direct',
      externalConfirmed: true,
      canWithdrawInHandshake: false,
      jobRef: 'HS-8912440',
      appliedDate: null,
      updatedDate: daysFromNow(-5),
      deadlineDate: daysFromNow(11),
      typicalResponseDays: [5, 10],
      resume: 'Maya_Chen_Frontend_Resume_v2.pdf',
      coverLetter: null,
      recruiter: {
        name: 'Owen Grant',
        title: 'Campus Talent Partner',
        email: 'o.grant@canva-demo.example.com',
        avatarBg: '#0E7490'
      },
      nextInterview: null,
      linkedEvent: null,
      followUpSentAt: null,
      notes: 'Nice stack match (TypeScript, Canvas, React). Apply after Datadog and Cloudflare deadlines.',
      checklist: [],
      timeline: [
        { date: isoDaysAgo(5, '10:05'), title: 'Saved from Jobs search', source: 'synced' }
      ]
    }
  ];

  const SEED_INBOX = [
    {
      id: 'msg-1',
      from: 'Samira Ali',
      company: 'GitHub',
      role: 'Software Engineer Intern — Developer Experience',
      jobId: 'app-108',
      subject: 'Interview slot confirmed — 30 min intro chat',
      preview: 'Hi Maya! Thanks for booking a time. Looking forward to chatting about your open-source projects...',
      date: isoDaysAgo(1, '16:22'),
      unread: true,
      direction: 'received'
    },
    {
      id: 'msg-2',
      from: 'Devon Patel',
      company: 'Stripe',
      role: 'Software Engineering Intern (Summer 2027)',
      jobId: 'app-101',
      subject: 'Next step: Technical screen prep guide',
      preview: 'Congratulations on moving forward! Here is what to expect during the 60-minute pairing session...',
      date: isoDaysAgo(2, '13:08'),
      unread: false,
      direction: 'received'
    },
    {
      id: 'msg-3',
      from: 'Maya Chen',
      company: 'Adobe',
      role: 'UI Engineering Intern — Creative Cloud',
      jobId: 'app-112',
      subject: 'Thank you — UI Engineering final panel',
      preview: 'Hi Rachel, thank you again for coordinating yesterday’s panel conversation with the Creative Cloud team...',
      date: isoDaysAgo(7, '10:30'),
      unread: false,
      direction: 'sent'
    }
  ];

  window.HS_DATA = {
    STUDENT_PROFILE,
    STAGE_OPTIONS,
    SEED_JOBS,
    SEED_INBOX,
    daysFromNow,
    isoDaysAgo
  };
})();
