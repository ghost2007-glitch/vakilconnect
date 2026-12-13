import 'dotenv/config';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { connectDB, ensureIndexes } from '../config/db.js';
import { AUTH_COOKIE_NAME, JWT_SIGN_OPTIONS } from '../middleware/authMiddleware.js';
import Booking from '../models/Booking.js';
import LawyerProfile from '../models/LawyerProfile.js';
import User from '../models/User.js';

const BASE = process.env.TEST_API_URL || 'http://127.0.0.1:5000/api';

async function apiReq(path, { method = 'GET', cookie, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.get('set-cookie') || '';
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data, setCookie };
}

function makeSessionCookie(user) {
  const token = jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    JWT_SIGN_OPTIONS
  );
  return `${AUTH_COOKIE_NAME}=${token}`;
}

function getFutureWeekdayDateStr(daysAheadStart) {
  for (let offset = daysAheadStart; offset < daysAheadStart + 7; offset += 1) {
    const candidate = new Date(Date.now() + offset * 24 * 60 * 60 * 1000);
    const dateStr = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(candidate);
    const [y, m, d] = dateStr.split('-').map((n) => Number.parseInt(n, 10));
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    if (dow >= 1 && dow <= 5) return dateStr;
  }
  return new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

async function runTests() {
  await connectDB();
  const createdClientIds = [];
  const createdBookingIds = [];

  try {
    // 1. Verify unique partial index exists in MongoDB
    const indexes = await ensureIndexes();
    const partialIdx = indexes.find(
      (idx) =>
        idx.unique === true &&
        idx.key?.lawyer === 1 &&
        idx.key?.slotStart === 1 &&
        idx.partialFilterExpression?.isActive === true
    );
    assert.ok(partialIdx, 'Unique partial index { lawyer: 1, slotStart: 1 } must exist');
    console.log('1. Verified unique partial index in MongoDB:', partialIdx.name);

    // 2. Load demo lawyer1, lawyer2, client1, client2
    const lawyer1Profile = await LawyerProfile.findOne({ slug: 'arjun-mehta' }).lean();
    assert.ok(lawyer1Profile, 'Seeded lawyer1 (arjun-mehta) must exist. Run `npm run seed` first.');

    const [lawyer1Login, lawyer2Login, client1Login, client2Login] = await Promise.all([
      apiReq('/auth/login', {
        method: 'POST',
        body: { email: 'lawyer1@vakilconnect.demo', password: 'Demo@1234' },
      }),
      apiReq('/auth/login', {
        method: 'POST',
        body: { email: 'lawyer2@vakilconnect.demo', password: 'Demo@1234' },
      }),
      apiReq('/auth/login', {
        method: 'POST',
        body: { email: 'client1@vakilconnect.demo', password: 'Demo@1234' },
      }),
      apiReq('/auth/login', {
        method: 'POST',
        body: { email: 'client2@vakilconnect.demo', password: 'Demo@1234' },
      }),
    ]);

    assert.equal(lawyer1Login.status, 200);
    assert.equal(lawyer2Login.status, 200);
    assert.equal(client1Login.status, 200);
    assert.equal(client2Login.status, 200);

    const lawyer1Cookie = lawyer1Login.setCookie.split(';')[0];
    const lawyer2Cookie = lawyer2Login.setCookie.split(';')[0];
    const client1Cookie = client1Login.setCookie.split(';')[0];
    const client2Cookie = client2Login.setCookie.split(';')[0];

    // 3. Fetch an available future slot from GET /api/lawyers/:id/slots
    const targetDate = getFutureWeekdayDateStr(7);
    const slotsRes = await apiReq(`/lawyers/${lawyer1Profile.user}/slots?date=${targetDate}`);
    assert.equal(slotsRes.status, 200);
    const openSlot = (slotsRes.data.slots || []).find((s) => s.available);
    assert.ok(openSlot, `Expected at least 1 open slot for ${targetDate}`);
    const targetSlotStart = openSlot.slotStart;
    console.log(`2. Selected open future slot: ${targetSlotStart}`);

    // 4. Create 50 distinct logged-in client accounts
    const runTag = Date.now();
    const racerUsers = await User.insertMany(
      Array.from({ length: 50 }, (_, idx) => ({
        name: `Race Client ${idx + 1}`,
        email: `race.client.${runTag}.${idx + 1}@vakilconnect.demo`,
        password: '$2b$12$placeholderhashedpasswordfortestonly123456789012345',
        role: 'client',
      }))
    );
    racerUsers.forEach((u) => createdClientIds.push(u._id));
    const racerCookies = racerUsers.map((u) => makeSessionCookie(u));

    // 5. Fire 50 simultaneous POST /api/bookings requests for the SAME lawyer & slot
    const raceResponses = await Promise.all(
      racerCookies.map((cookie) =>
        apiReq('/bookings', {
          method: 'POST',
          cookie,
          body: {
            lawyerId: lawyer1Profile.user.toString(),
            slotStart: targetSlotStart,
            matterSummary: 'Concurrency race test booking',
          },
        })
      )
    );

    const createdList = raceResponses.filter((r) => r.status === 201);
    const conflictList = raceResponses.filter((r) => r.status === 409);
    const otherList = raceResponses.filter((r) => r.status !== 201 && r.status !== 409);

    assert.equal(otherList.length, 0, `Unexpected responses: ${JSON.stringify(otherList)}`);
    assert.equal(createdList.length, 1, `Expected 1 created (201), got ${createdList.length}`);
    assert.equal(conflictList.length, 49, `Expected 49 conflicts (409), got ${conflictList.length}`);

    const winnerBooking = createdList[0].data.booking;
    const winnerCookie = racerCookies[raceResponses.findIndex((r) => r.status === 201)];
    createdBookingIds.push(winnerBooking.id);

    const activeCountInDb = await Booking.countDocuments({
      lawyer: lawyer1Profile.user,
      slotStart: new Date(targetSlotStart),
      isActive: true,
    });
    assert.equal(activeCountInDb, 1, 'Database must have exactly 1 active booking for the slot');
    console.log(
      `3. 50-request concurrency race passed: 1 created (201), 49 conflicts (409), 1 active DB doc.`
    );

    // 6. Verify slot now shows available: false in GET /slots
    const afterBookSlots = await apiReq(`/lawyers/${lawyer1Profile.user}/slots?date=${targetDate}`);
    const bookedSlotEntry = afterBookSlots.data.slots.find((s) => s.slotStart === targetSlotStart);
    assert.equal(bookedSlotEntry.available, false);
    console.log('4. Slots API confirms booked slot is marked unavailable.');

    // 7. Verify another client cannot cancel winner's booking (403)
    const hijackCancel = await apiReq(`/bookings/${winnerBooking.id}/cancel`, {
      method: 'PATCH',
      cookie: client1Cookie,
    });
    assert.equal(hijackCancel.status, 403);

    // 8. Verify another lawyer cannot accept/decline/cancel lawyer1's booking (403)
    const wrongLawyerAccept = await apiReq(`/bookings/${winnerBooking.id}/accept`, {
      method: 'PATCH',
      cookie: lawyer2Cookie,
    });
    assert.equal(wrongLawyerAccept.status, 403);
    const wrongLawyerReqs = await apiReq('/lawyer/requests', { cookie: lawyer2Cookie });
    assert.equal(
      wrongLawyerReqs.data.requests.some((r) => r.id === winnerBooking.id),
      false,
      'Lawyer2 must not see Lawyer1 bookings'
    );
    console.log('5. Cross-client and cross-lawyer ownership restrictions verified (403).');

    // 9. Winner cancels -> status=cancelled, isActive=false, slot becomes available & rebookable
    const cancelRes = await apiReq(`/bookings/${winnerBooking.id}/cancel`, {
      method: 'PATCH',
      cookie: winnerCookie,
    });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.data.booking.status, 'cancelled');
    assert.equal(cancelRes.data.booking.isActive, false);

    const afterCancelSlots = await apiReq(`/lawyers/${lawyer1Profile.user}/slots?date=${targetDate}`);
    const releasedSlotEntry = afterCancelSlots.data.slots.find(
      (s) => s.slotStart === targetSlotStart
    );
    assert.equal(releasedSlotEntry.available, true);

    const rebookRes = await apiReq('/bookings', {
      method: 'POST',
      cookie: client2Cookie,
      body: {
        lawyerId: lawyer1Profile.user.toString(),
        slotStart: targetSlotStart,
        matterSummary: 'Rebooking after cancellation',
      },
    });
    assert.equal(rebookRes.status, 201);
    const rebookedId = rebookRes.data.booking.id;
    createdBookingIds.push(rebookedId);
    console.log('6. Cancelled slot freed and successfully rebooked (201).');

    // 10. Lawyer1 accepts -> confirmed -> invalid repeat accept (400) -> completes (200)
    const acceptRes = await apiReq(`/bookings/${rebookedId}/accept`, {
      method: 'PATCH',
      cookie: lawyer1Cookie,
    });
    assert.equal(acceptRes.status, 200);
    assert.equal(acceptRes.data.booking.status, 'confirmed');
    assert.equal(acceptRes.data.booking.isActive, true);
    assert.ok(acceptRes.data.booking.meetingLink);

    const repeatAccept = await apiReq(`/bookings/${rebookedId}/accept`, {
      method: 'PATCH',
      cookie: lawyer1Cookie,
    });
    assert.equal(repeatAccept.status, 400);

    const completeRes = await apiReq(`/bookings/${rebookedId}/complete`, {
      method: 'PATCH',
      cookie: lawyer1Cookie,
    });
    assert.equal(completeRes.status, 200);
    assert.equal(completeRes.data.booking.status, 'completed');
    assert.equal(completeRes.data.booking.isActive, false);
    console.log('7. Lawyer accept/complete status transitions and guards verified.');

    // 11. Reject past slot (400) and unscheduled slot (400)
    const pastIso = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const pastRes = await apiReq('/bookings', {
      method: 'POST',
      cookie: client1Cookie,
      body: {
        lawyerId: lawyer1Profile.user.toString(),
        slotStart: pastIso,
        matterSummary: 'Past slot test',
      },
    });
    assert.equal(pastRes.status, 400);

    const offHourIso = `${targetDate}T21:30:00.000Z`; // 03:00 AM IST next day
    const offHourRes = await apiReq('/bookings', {
      method: 'POST',
      cookie: client1Cookie,
      body: {
        lawyerId: lawyer1Profile.user.toString(),
        slotStart: offHourIso,
        matterSummary: 'Unscheduled slot test',
      },
    });
    assert.equal(offHourRes.status, 400);
    console.log('8. Past slot and unscheduled slot rejected with 400.');

    console.log('\nALL DOUBLE-BOOKING & CONCURRENCY TESTS PASSED!');
  } finally {
    if (createdBookingIds.length > 0) {
      await Booking.deleteMany({ _id: { $in: createdBookingIds } });
    }
    if (createdClientIds.length > 0) {
      await User.deleteMany({ _id: { $in: createdClientIds } });
    }
    await mongoose.disconnect();
  }
}

runTests().catch((err) => {
  console.error('BOOKING CONCURRENCY TEST FAILED:', err);
  process.exit(1);
});
