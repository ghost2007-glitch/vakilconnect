export const PRACTICE_AREAS = [
  {
    id: 'family',
    name: 'Family',
    label: 'Family Law',
    icon: 'family_restroom',
    description: 'Matrimonial, custody, maintenance, and succession matters.',
  },
  {
    id: 'criminal',
    name: 'Criminal',
    label: 'Criminal Law',
    icon: 'gavel',
    description: 'Bail applications, FIR quashing, trial defense, and appeals.',
  },
  {
    id: 'property',
    name: 'Property',
    label: 'Property Law',
    icon: 'apartment',
    description: 'Title verification, RERA disputes, tenancy, and conveyancing.',
  },
  {
    id: 'corporate',
    name: 'Corporate',
    label: 'Corporate Law',
    icon: 'business_center',
    description: 'Commercial contracts, NCLT insolvency, and regulatory compliance.',
  },
  {
    id: 'cyber',
    name: 'Cyber',
    label: 'Cyber Law',
    icon: 'shield_lock',
    description: 'Online fraud, data privacy, IT Act notices, and digital IP.',
  },
];

export const CITIES = ['New Delhi', 'Mumbai', 'Bengaluru', 'Chennai'];

export const LANGUAGES = ['English', 'Hindi', 'Marathi', 'Tamil', 'Kannada'];

export const LAWYERS = [
  {
    slug: 'arjun-mehta',
    name: 'Adv. Arjun Mehta',
    barEnrolmentNo: 'D/1842/2011',
    experienceYears: 14,
    city: 'New Delhi',
    citySlug: 'new-delhi',
    languages: ['English', 'Hindi'],
    languagesDetailed: ['English (Fluent)', 'Hindi (Native)'],
    practiceAreaKeys: ['corporate', 'property'],
    practiceAreas: ['Corporate Law', 'Property Law'],
    profileTags: ['Corporate Law', 'Property Law', 'Commercial Arbitration'],
    courtsSummary: 'Delhi High Court · NCLT',
    courtsList: [
      'High Court of Delhi',
      'National Company Law Tribunal (NCLT)',
      'Delhi District & Sessions Courts',
    ],
    about:
      'Adv. Arjun Mehta advises founders, family businesses, and property owners on commercial contracts, shareholder disputes, and real estate title due diligence. Enrolled with the Bar Council of Delhi since 2011, he regularly appears before the Delhi High Court and the National Company Law Tribunal (NCLT).',
    experienceTimeline: [
      {
        period: '2018 – Present',
        role: 'Independent Counsel — Mehta Legal Chambers, New Delhi',
        description:
          'Representing corporate and individual clients in commercial litigation, NCLT insolvency matters, and property title disputes.',
      },
      {
        period: '2014 – 2018',
        role: 'Senior Associate — Kapur & Associates',
        description:
          'Led contract drafting, joint venture structuring, and real estate due diligence across NCR.',
      },
      {
        period: '2011 – 2014',
        role: 'Junior Advocate — Chambers of Sr. Adv. R. N. Malhotra',
        description:
          'Assisted with writ petitions, civil appeals, and commercial arbitration pleadings at the Delhi High Court.',
      },
    ],
    consultationFee: 1500,
    durationMinutes: 30,
    image: '/images/lawyer_arjun_mehta.jpg',
    timeSlots: [
      { time: '10:00 AM', available: true },
      { time: '11:30 AM', available: true },
      { time: '03:00 PM', available: true },
      { time: '04:30 PM', available: true },
      { time: '06:00 PM', available: true },
      { time: '07:00 PM', available: false },
    ],
  },
  {
    slug: 'priya-sharma',
    name: 'Adv. Priya Sharma',
    barEnrolmentNo: 'MAH/2914/2014',
    experienceYears: 11,
    city: 'Mumbai',
    citySlug: 'mumbai',
    languages: ['English', 'Hindi', 'Marathi'],
    languagesDetailed: ['English (Fluent)', 'Hindi (Fluent)', 'Marathi (Native)'],
    practiceAreaKeys: ['family', 'property'],
    practiceAreas: ['Family Law', 'Property Law'],
    profileTags: ['Family Law', 'Property Law', 'RERA & Succession'],
    courtsSummary: 'Bombay High Court',
    courtsList: [
      'High Court of Judicature at Bombay',
      'Family Court, Bandra',
      'Maharashtra RERA Appellate Tribunal',
    ],
    about:
      'Adv. Priya Sharma practices in matrimonial mediation, succession planning, and real estate disputes before the Bombay High Court and Maharashtra RERA forums. Enrolled with the Bar Council of Maharashtra & Goa since 2014, she focuses on structured resolution and clear title documentation.',
    experienceTimeline: [
      {
        period: '2019 – Present',
        role: 'Principal Advocate — Sharma & Associates, Mumbai',
        description:
          'Handling family settlements, probate proceedings, and residential redevelopment disputes in Mumbai.',
      },
      {
        period: '2014 – 2019',
        role: 'Associate — Deshpande Legal Chambers',
        description:
          'Appeared in civil and family matters across trial courts and the Bombay High Court.',
      },
    ],
    consultationFee: 1400,
    durationMinutes: 30,
    image: '/images/lawyer_priya_sharma.jpg',
    timeSlots: [
      { time: '10:00 AM', available: true },
      { time: '11:30 AM', available: true },
      { time: '02:30 PM', available: true },
      { time: '04:00 PM', available: true },
      { time: '05:30 PM', available: false },
      { time: '06:30 PM', available: true },
    ],
  },
  {
    slug: 'rohan-deshmukh',
    name: 'Adv. Rohan Deshmukh',
    barEnrolmentNo: 'KAR/1092/2006',
    experienceYears: 19,
    city: 'Bengaluru',
    citySlug: 'bengaluru',
    languages: ['English', 'Kannada', 'Hindi'],
    languagesDetailed: ['English (Fluent)', 'Kannada (Native)', 'Hindi (Conversational)'],
    practiceAreaKeys: ['criminal', 'cyber'],
    practiceAreas: ['Criminal Law', 'Cyber Law'],
    profileTags: ['Criminal Law', 'Cyber Law', 'Writ Litigation'],
    courtsSummary: 'Karnataka High Court',
    courtsList: [
      'High Court of Karnataka',
      'City Civil & Sessions Court, Bengaluru',
      'Special Court for Cyber Offences',
    ],
    about:
      'Adv. Rohan Deshmukh brings 19 years of trial and appellate experience in criminal defence, bail matters, and IT Act proceedings before the Karnataka High Court. Enrolled since 2006, he advises clients on FIR quashing, economic offences, and digital evidence.',
    experienceTimeline: [
      {
        period: '2013 – Present',
        role: 'Senior Trial Counsel — Deshmukh Chambers, Bengaluru',
        description:
          'Leading criminal appellate litigation, anticipatory bail petitions, and cyber-fraud defence.',
      },
      {
        period: '2006 – 2013',
        role: 'Advocate — Rao & Partners, Bengaluru',
        description:
          'Practiced criminal trials, cross-examinations, and High Court criminal revisions.',
      },
    ],
    consultationFee: 1800,
    durationMinutes: 30,
    image: '/images/lawyer_rohan_deshmukh.jpg',
    timeSlots: [
      { time: '09:30 AM', available: true },
      { time: '11:00 AM', available: true },
      { time: '03:00 PM', available: false },
      { time: '04:30 PM', available: true },
      { time: '06:00 PM', available: true },
      { time: '07:00 PM', available: true },
    ],
  },
  {
    slug: 'ananya-iyer',
    name: 'Adv. Ananya Iyer',
    barEnrolmentNo: 'TN/4120/2017',
    experienceYears: 8,
    city: 'Chennai',
    citySlug: 'chennai',
    languages: ['English', 'Tamil'],
    languagesDetailed: ['English (Fluent)', 'Tamil (Native)'],
    practiceAreaKeys: ['cyber', 'corporate'],
    practiceAreas: ['Cyber Law', 'Corporate Law'],
    profileTags: ['Cyber Law', 'Corporate Law', 'Data Privacy & DPDP'],
    courtsSummary: 'Madras High Court · TDSAT',
    courtsList: [
      'Madras High Court',
      'Telecom Disputes Settlement and Appellate Tribunal (TDSAT)',
      'Commercial Courts, Chennai',
    ],
    about:
      'Adv. Ananya Iyer counsels technology companies and individuals on data protection compliance, IT Act notices, SaaS agreements, and online intellectual property protection. Enrolled with the Bar Council of Tamil Nadu & Puducherry since 2017.',
    experienceTimeline: [
      {
        period: '2020 – Present',
        role: 'Technology & Corporate Counsel — Iyer Legal, Chennai',
        description:
          'Advising startups on DPDP compliance, cybersecurity incident response, and commercial contracts.',
      },
      {
        period: '2017 – 2020',
        role: 'Associate — Sundaram & Co. Advocates',
        description:
          'Handled IP enforcement, domain disputes, and commercial litigation at the Madras High Court.',
      },
    ],
    consultationFee: 1200,
    durationMinutes: 30,
    image: '/images/lawyer_ananya_iyer.jpg',
    timeSlots: [
      { time: '10:30 AM', available: true },
      { time: '12:00 PM', available: true },
      { time: '03:30 PM', available: true },
      { time: '04:00 PM', available: true },
      { time: '05:30 PM', available: true },
      { time: '07:00 PM', available: false },
    ],
  },
  {
    slug: 'vikram-kapoor',
    name: 'Adv. Vikram Kapoor',
    barEnrolmentNo: 'D/2205/2013',
    experienceYears: 12,
    city: 'New Delhi',
    citySlug: 'new-delhi',
    languages: ['English', 'Hindi', 'Punjabi'],
    languagesDetailed: ['English (Fluent)', 'Hindi (Native)', 'Punjabi (Fluent)'],
    practiceAreaKeys: ['criminal', 'family'],
    practiceAreas: ['Criminal Law', 'Family Law'],
    profileTags: ['Criminal Law', 'Family Law', 'Appellate Practice'],
    courtsSummary: 'Supreme Court · Delhi HC',
    courtsList: [
      'Supreme Court of India',
      'High Court of Delhi',
      'Patiala House & Tis Hazari Courts',
    ],
    about:
      'Adv. Vikram Kapoor represents clients in criminal defence, matrimonial litigation, and special leave petitions before the Delhi High Court and the Supreme Court of India. Enrolled with the Bar Council of Delhi since 2013.',
    experienceTimeline: [
      {
        period: '2017 – Present',
        role: 'Advocate-on-Record Practice — Kapoor Law Office, New Delhi',
        description:
          'Conducting bail hearings, quashing petitions, and contested custody matters across Delhi courts.',
      },
      {
        period: '2013 – 2017',
        role: 'Associate Advocate — Chambers of Adv. S. K. Khanna',
        description:
          'Drafted criminal appeals, maintenance petitions, and trial court briefs.',
      },
    ],
    consultationFee: 1600,
    durationMinutes: 30,
    image: '/images/lawyer_vikram_kapoor.jpg',
    timeSlots: [
      { time: '10:00 AM', available: true },
      { time: '11:30 AM', available: false },
      { time: '02:00 PM', available: true },
      { time: '04:30 PM', available: true },
      { time: '06:00 PM', available: true },
      { time: '07:00 PM', available: true },
    ],
  },
];

export const INITIAL_UPCOMING_BOOKINGS = [
  {
    id: 'VKC-2026-8419',
    reference: 'VKC-2026-8419',
    lawyerSlug: 'arjun-mehta',
    lawyerName: 'Adv. Arjun Mehta',
    lawyerSubtitle: 'Corporate & Property Law · D/1842/2011',
    lawyerImage: '/images/lawyer_arjun_mehta.jpg',
    status: 'Confirmed',
    dateTimeDisplay: '14 Dec 2026 · 11:30 AM',
    fullDateTimeDisplay: 'Mon, 14 Dec 2026 · 11:30 AM IST',
    durationAndFee: '30 minutes · ₹1,500',
    clientName: 'Siddharth Rao',
    callFormat: 'Encrypted Video Consultation',
  },
  {
    id: 'VKC-2026-8452',
    reference: 'VKC-2026-8452',
    lawyerSlug: 'ananya-iyer',
    lawyerName: 'Adv. Ananya Iyer',
    lawyerSubtitle: 'Cyber & Corporate Law · TN/4120/2017',
    lawyerImage: '/images/lawyer_ananya_iyer.jpg',
    status: 'Awaiting Confirmation',
    dateTimeDisplay: '17 Dec 2026 · 04:00 PM',
    fullDateTimeDisplay: 'Thu, 17 Dec 2026 · 04:00 PM IST',
    durationAndFee: '30 minutes · ₹1,200',
    clientName: 'Siddharth Rao',
    callFormat: 'Encrypted Video Consultation',
  },
];

export const INITIAL_PAST_BOOKINGS = [
  {
    id: 'past-1',
    lawyerSlug: 'priya-sharma',
    lawyerName: 'Adv. Priya Sharma',
    practiceArea: 'Property Law',
    dateDisplay: '19 Nov 2026 · 02:30 PM',
    status: 'Completed',
  },
  {
    id: 'past-2',
    lawyerSlug: 'vikram-kapoor',
    lawyerName: 'Adv. Vikram Kapoor',
    practiceArea: 'Family Law',
    dateDisplay: '04 Oct 2026 · 11:00 AM',
    status: 'Completed',
  },
];

export const INITIAL_LAWYER_REQUESTS = [
  {
    id: 'req-1',
    clientName: 'Neha Kulkarni',
    dateTime: '15 Dec · 10:00 AM IST',
    practiceTopic: 'Property Law · Title Verification',
    summary:
      '"Need a 30-minute review of a builder-buyer agreement and chain of title documents for a flat in South Delhi."',
    status: 'pending',
  },
  {
    id: 'req-2',
    clientName: 'Karan Malhotra',
    dateTime: '16 Dec · 03:00 PM IST',
    practiceTopic: 'Corporate Law · Founder Agreement',
    summary:
      '"Looking for guidance on co-founder equity vesting clauses and IP assignment before our seed round."',
    status: 'pending',
  },
];

export const INITIAL_WEEKLY_AVAILABILITY = [
  { day: 'Monday', enabled: true, hours: '10:00 AM – 06:00 PM' },
  { day: 'Tuesday', enabled: true, hours: '10:00 AM – 06:00 PM' },
  { day: 'Wednesday', enabled: true, hours: '02:00 PM – 07:00 PM' },
  { day: 'Thursday', enabled: true, hours: '10:00 AM – 06:00 PM' },
  { day: 'Friday', enabled: true, hours: '10:00 AM – 05:00 PM' },
  { day: 'Saturday', enabled: false, hours: '10:00 AM – 02:00 PM' },
];

export const INITIAL_VERIFICATION_QUEUE = [
  {
    id: 'ver-1',
    name: 'Adv. Meera Nair',
    barEnrolmentNo: 'MAH/3419/2018',
    stateBarCouncil: 'Maharashtra & Goa',
    practiceAndCity: 'Family · Pune',
    submittedDate: '07 Dec 2026',
    status: 'Pending',
  },
  {
    id: 'ver-2',
    name: 'Adv. Devashish Chatterjee',
    barEnrolmentNo: 'WB/1904/2015',
    stateBarCouncil: 'West Bengal',
    practiceAndCity: 'Corporate · Kolkata',
    submittedDate: '06 Dec 2026',
    status: 'Pending',
  },
  {
    id: 'ver-3',
    name: 'Adv. Farhan Siddiqui',
    barEnrolmentNo: 'D/5120/2019',
    stateBarCouncil: 'Delhi',
    practiceAndCity: 'Cyber · New Delhi',
    submittedDate: '05 Dec 2026',
    status: 'Pending',
  },
  {
    id: 'ver-4',
    name: 'Adv. Kavita Reddy',
    barEnrolmentNo: 'TS/2841/2016',
    stateBarCouncil: 'Telangana',
    practiceAndCity: 'Property · Hyderabad',
    submittedDate: '04 Dec 2026',
    status: 'Pending',
  },
];
