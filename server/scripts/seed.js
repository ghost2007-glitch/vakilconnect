import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Booking from '../models/Booking.js';
import LawyerProfile from '../models/LawyerProfile.js';
import User from '../models/User.js';

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to run demo seed script when NODE_ENV=production.');
  process.exit(1);
}

const DEMO_PASSWORD = process.env.DEMO_SEED_PASSWORD || 'Demo@1234';

async function seed() {
  try {
    await connectDB();

    await Promise.all([
      Booking.deleteMany({}),
      LawyerProfile.deleteMany({}),
      User.deleteMany({}),
    ]);

    const admin = await User.create({
      name: 'Verification Admin',
      email: 'admin@vakilconnect.demo',
      password: DEMO_PASSWORD,
      role: 'admin',
    });

    const [client1, client2] = await User.create([
      {
        name: 'Siddharth Rao',
        email: 'client1@vakilconnect.demo',
        password: DEMO_PASSWORD,
        role: 'client',
      },
      {
        name: 'Neha Kulkarni',
        email: 'client2@vakilconnect.demo',
        password: DEMO_PASSWORD,
        role: 'client',
      },
    ]);

    const [lawyerUser1, lawyerUser2, lawyerUser3] = await User.create([
      {
        name: 'Adv. Arjun Mehta',
        email: 'lawyer1@vakilconnect.demo',
        password: DEMO_PASSWORD,
        role: 'lawyer',
      },
      {
        name: 'Adv. Priya Sharma',
        email: 'lawyer2@vakilconnect.demo',
        password: DEMO_PASSWORD,
        role: 'lawyer',
      },
      {
        name: 'Adv. Rohan Deshmukh',
        email: 'lawyer3@vakilconnect.demo',
        password: DEMO_PASSWORD,
        role: 'lawyer',
      },
    ]);

    const [lawyer1, lawyer2, lawyer3] = await LawyerProfile.create([
      {
        user: lawyerUser1._id,
        slug: 'arjun-mehta',
        name: 'Adv. Arjun Mehta',
        barEnrolmentNo: 'D/1842/2011',
        stateBarCouncil: 'Delhi',
        practiceAreas: ['Corporate Law', 'Property Law'],
        practiceAreaKeys: ['corporate', 'property'],
        profileTags: ['Corporate Law', 'Property Law', 'Commercial Arbitration'],
        city: 'New Delhi',
        languages: ['English', 'Hindi'],
        languagesDetailed: ['English (Fluent)', 'Hindi (Native)'],
        experienceYears: 14,
        courtsSummary: 'Delhi High Court · NCLT',
        courtsList: [
          'High Court of Delhi',
          'National Company Law Tribunal (NCLT)',
          'Delhi District & Sessions Courts',
        ],
        about:
          'Adv. Arjun Mehta advises founders, family businesses, and property owners on commercial contracts, shareholder disputes, and real estate title due diligence. Enrolled with the Bar Council of Delhi since 2011, he regularly appears before the Delhi High Court and the National Company Law Tribunal (NCLT).',
        consultationFee: 1500,
        durationMinutes: 30,
        image: '/images/lawyer_arjun_mehta.jpg',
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
        weeklyAvailability: [
          { day: 'Monday', enabled: true, hours: '10:00 AM – 06:00 PM' },
          { day: 'Tuesday', enabled: true, hours: '10:00 AM – 06:00 PM' },
          { day: 'Wednesday', enabled: true, hours: '02:00 PM – 07:00 PM' },
          { day: 'Thursday', enabled: true, hours: '10:00 AM – 06:00 PM' },
          { day: 'Friday', enabled: true, hours: '10:00 AM – 05:00 PM' },
          { day: 'Saturday', enabled: false, hours: '10:00 AM – 02:00 PM' },
        ],
        availableSlots: ['10:00 AM', '11:30 AM', '03:00 PM', '04:30 PM', '06:00 PM'],
        verificationStatus: 'Verified',
        submittedDate: '01 Dec 2026',
      },
      {
        user: lawyerUser2._id,
        slug: 'priya-sharma',
        name: 'Adv. Priya Sharma',
        barEnrolmentNo: 'MAH/2914/2014',
        stateBarCouncil: 'Maharashtra & Goa',
        practiceAreas: ['Family Law', 'Property Law'],
        practiceAreaKeys: ['family', 'property'],
        profileTags: ['Family Law', 'Property Law', 'RERA & Succession'],
        city: 'Mumbai',
        languages: ['English', 'Hindi', 'Marathi'],
        languagesDetailed: ['English (Fluent)', 'Hindi (Fluent)', 'Marathi (Native)'],
        experienceYears: 11,
        courtsSummary: 'Bombay High Court',
        courtsList: [
          'High Court of Judicature at Bombay',
          'Family Court, Bandra',
          'Maharashtra RERA Appellate Tribunal',
        ],
        about:
          'Adv. Priya Sharma practices in matrimonial mediation, succession planning, and real estate disputes before the Bombay High Court and Maharashtra RERA forums. Enrolled with the Bar Council of Maharashtra & Goa since 2014, she focuses on structured resolution and clear title documentation.',
        consultationFee: 1400,
        durationMinutes: 30,
        image: '/images/lawyer_priya_sharma.jpg',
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
        weeklyAvailability: [
          { day: 'Monday', enabled: true, hours: '10:00 AM – 06:00 PM' },
          { day: 'Tuesday', enabled: true, hours: '10:00 AM – 06:00 PM' },
          { day: 'Wednesday', enabled: true, hours: '10:00 AM – 06:00 PM' },
          { day: 'Thursday', enabled: true, hours: '10:00 AM – 06:00 PM' },
          { day: 'Friday', enabled: true, hours: '10:00 AM – 04:00 PM' },
          { day: 'Saturday', enabled: true, hours: '10:30 AM – 01:30 PM' },
        ],
        availableSlots: ['10:00 AM', '11:30 AM', '02:30 PM', '04:00 PM', '06:30 PM'],
        verificationStatus: 'Verified',
        submittedDate: '03 Dec 2026',
      },
      {
        user: lawyerUser3._id,
        slug: 'rohan-deshmukh',
        name: 'Adv. Rohan Deshmukh',
        barEnrolmentNo: 'KAR/1092/2006',
        stateBarCouncil: 'Karnataka',
        practiceAreas: ['Criminal Law', 'Cyber Law'],
        practiceAreaKeys: ['criminal', 'cyber'],
        profileTags: ['Criminal Law', 'Cyber Law', 'Writ Litigation'],
        city: 'Bengaluru',
        languages: ['English', 'Kannada', 'Hindi'],
        languagesDetailed: ['English (Fluent)', 'Kannada (Native)', 'Hindi (Conversational)'],
        experienceYears: 19,
        courtsSummary: 'Karnataka High Court',
        courtsList: [
          'High Court of Karnataka',
          'City Civil & Sessions Court, Bengaluru',
          'Special Court for Cyber Offences',
        ],
        about:
          'Adv. Rohan Deshmukh brings 19 years of trial and appellate experience in criminal defence, bail matters, and IT Act proceedings before the Karnataka High Court. Enrolled since 2006, he advises clients on FIR quashing, economic offences, and digital evidence.',
        consultationFee: 1800,
        durationMinutes: 30,
        image: '/images/lawyer_rohan_deshmukh.jpg',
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
        weeklyAvailability: [
          { day: 'Monday', enabled: true, hours: '09:30 AM – 06:00 PM' },
          { day: 'Tuesday', enabled: true, hours: '09:30 AM – 06:00 PM' },
          { day: 'Wednesday', enabled: true, hours: '09:30 AM – 06:00 PM' },
          { day: 'Thursday', enabled: true, hours: '09:30 AM – 06:00 PM' },
          { day: 'Friday', enabled: true, hours: '09:30 AM – 05:00 PM' },
          { day: 'Saturday', enabled: false, hours: '10:00 AM – 01:00 PM' },
        ],
        availableSlots: ['09:30 AM', '11:00 AM', '04:30 PM', '06:00 PM', '07:00 PM'],
        verificationStatus: 'Verified',
        submittedDate: '05 Dec 2026',
      },
    ]);

    await Booking.create([
      {
        reference: 'VKC-2026-8419',
        client: client1._id,
        clientName: client1.name,
        lawyer: lawyer1._id,
        lawyerUser: lawyerUser1._id,
        lawyerSlug: lawyer1.slug,
        lawyerName: lawyer1.name,
        lawyerSubtitle: `${lawyer1.practiceAreas.join(' & ')} · ${lawyer1.barEnrolmentNo}`,
        lawyerPracticeLine: `${lawyer1.practiceAreas.join(' & ')} · Bar Enrolment: ${lawyer1.barEnrolmentNo}`,
        lawyerImage: lawyer1.image,
        practiceTopic: 'Corporate Law · Commercial Lease',
        date: '2026-12-20',
        slot: '11:30 AM',
        matterSummary: 'Review of commercial office lease renewal terms in Connaught Place.',
        status: 'Confirmed',
        fee: lawyer1.consultationFee,
        durationMinutes: lawyer1.durationMinutes,
      },
      {
        reference: 'VKC-2026-8452',
        client: client1._id,
        clientName: client1.name,
        lawyer: lawyer2._id,
        lawyerUser: lawyerUser2._id,
        lawyerSlug: lawyer2.slug,
        lawyerName: lawyer2.name,
        lawyerSubtitle: `${lawyer2.practiceAreas.join(' & ')} · ${lawyer2.barEnrolmentNo}`,
        lawyerPracticeLine: `${lawyer2.practiceAreas.join(' & ')} · Bar Enrolment: ${lawyer2.barEnrolmentNo}`,
        lawyerImage: lawyer2.image,
        practiceTopic: 'Property Law · RERA Consultation',
        date: '2026-12-22',
        slot: '04:00 PM',
        matterSummary: 'Delayed possession notice and RERA complaint filing options.',
        status: 'Awaiting Confirmation',
        fee: lawyer2.consultationFee,
        durationMinutes: lawyer2.durationMinutes,
      },
      {
        reference: 'VKC-2026-8105',
        client: client1._id,
        clientName: client1.name,
        lawyer: lawyer3._id,
        lawyerUser: lawyerUser3._id,
        lawyerSlug: lawyer3.slug,
        lawyerName: lawyer3.name,
        lawyerSubtitle: `${lawyer3.practiceAreas.join(' & ')} · ${lawyer3.barEnrolmentNo}`,
        lawyerPracticeLine: `${lawyer3.practiceAreas.join(' & ')} · Bar Enrolment: ${lawyer3.barEnrolmentNo}`,
        lawyerImage: lawyer3.image,
        practiceTopic: 'Cyber Law',
        date: '2026-11-19',
        slot: '11:00 AM',
        matterSummary: 'Initial advisory regarding online impersonation takedown.',
        status: 'Completed',
        fee: lawyer3.consultationFee,
        durationMinutes: lawyer3.durationMinutes,
      },
      {
        reference: 'VKC-2026-8490',
        client: client2._id,
        clientName: client2.name,
        lawyer: lawyer1._id,
        lawyerUser: lawyerUser1._id,
        lawyerSlug: lawyer1.slug,
        lawyerName: lawyer1.name,
        lawyerSubtitle: `${lawyer1.practiceAreas.join(' & ')} · ${lawyer1.barEnrolmentNo}`,
        lawyerPracticeLine: `${lawyer1.practiceAreas.join(' & ')} · Bar Enrolment: ${lawyer1.barEnrolmentNo}`,
        lawyerImage: lawyer1.image,
        practiceTopic: 'Property Law · Title Verification',
        date: '2026-12-23',
        slot: '10:00 AM',
        matterSummary:
          'Need a 30-minute review of a builder-buyer agreement and chain of title documents for a flat in South Delhi.',
        status: 'Awaiting Confirmation',
        fee: lawyer1.consultationFee,
        durationMinutes: lawyer1.durationMinutes,
      },
    ]);

    console.log('Demo seed completed successfully:');
    console.log(`  Admin:   ${admin.email}`);
    console.log(`  Lawyers: lawyer1@vakilconnect.demo, lawyer2@vakilconnect.demo, lawyer3@vakilconnect.demo`);
    console.log(`  Clients: client1@vakilconnect.demo, client2@vakilconnect.demo`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
