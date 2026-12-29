import assert from 'node:assert/strict';
import {after, before, describe, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => {
  app = await startTestServer();
});
after(async () => {
  await app.stop();
});

test('rejects cancelling an already cancelled single booking with 409', async () => {
  const createResponse = await app.book({
    date: '2099-07-01',
    title: 'Already cancelled single',
  });
  assert.equal(createResponse.status, 201);

  const created = (await app.listBookings()).find(
    (item) => item.title === 'Already cancelled single',
  );
  assert.ok(created);

  const firstCancel = await app.api(`/api/bookings/${created.id}/cancel`, 'PATCH', {
    scope: 'single',
  });
  assert.equal(firstCancel.status, 200);

  const secondCancel = await app.api(`/api/bookings/${created.id}/cancel`, 'PATCH', {
    scope: 'single',
  });
  assert.equal(secondCancel.status, 409);
  assert.match(secondCancel.body.error, /đã được hủy/i);

  const reloaded = (await app.listBookings()).find((item) => item.id === created.id);
  assert.equal(reloaded.status, 'cancelled');
});

test('rejects cancelling following occurrences when target booking is already cancelled', async () => {
  const createResponse = await app.book({
    date: '2099-07-08',
    title: 'Already cancelled series',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(createResponse.status, 201);

  const seriesItems = (await app.listBookings()).filter(
    (item) => item.title === 'Already cancelled series',
  );
  assert.equal(seriesItems.length, 3);

  const firstOccurrence = seriesItems[0];
  const singleCancel = await app.api(`/api/bookings/${firstOccurrence.id}/cancel`, 'PATCH', {
    scope: 'single',
  });
  assert.equal(singleCancel.status, 200);

  const followingCancel = await app.api(`/api/bookings/${firstOccurrence.id}/cancel`, 'PATCH', {
    scope: 'following',
  });
  assert.equal(followingCancel.status, 409);
  assert.match(followingCancel.body.error, /đã được hủy/i);

  const reloadedSeries = (await app.listBookings()).filter(
    (item) => item.title === 'Already cancelled series',
  );
  assert.equal(reloadedSeries[0].status, 'cancelled');
  assert.equal(reloadedSeries[1].status, 'booked');
  assert.equal(reloadedSeries[2].status, 'booked');
});

describe('started booking cancellation rules (fixed clock 2026-12-20T09:00:00)', () => {
  let timedApp;

  before(async () => {
    timedApp = await startTestServer({APP_NOW: '2026-12-20T09:00:00'});
  });

  after(async () => {
    await timedApp.stop();
  });

  test('rejects cancelling a booking that already started in the past', async () => {
    const createResponse = await timedApp.book({
      roomId: 1,
      date: '2026-12-20',
      startTime: '08:00',
      endTime: '09:00',
      title: 'Past booking',
    });
    assert.equal(createResponse.status, 201);

    const created = (await timedApp.listBookings()).find((item) => item.title === 'Past booking');
    assert.ok(created);

    const cancelResponse = await timedApp.api(`/api/bookings/${created.id}/cancel`, 'PATCH', {
      scope: 'single',
    });
    assert.equal(cancelResponse.status, 409);
    assert.match(cancelResponse.body.error, /đã bắt đầu/i);

    const reloaded = (await timedApp.listBookings()).find((item) => item.id === created.id);
    assert.equal(reloaded.status, 'booked');
  });

  test('rejects cancelling at exact start time boundary while allowing 1 minute later', async () => {
    assert.equal(
      (
        await timedApp.book({
          roomId: 2,
          date: '2026-12-20',
          startTime: '09:00',
          endTime: '10:00',
          title: 'Exact start boundary',
        })
      ).status,
      201,
    );
    assert.equal(
      (
        await timedApp.book({
          roomId: 3,
          date: '2026-12-20',
          startTime: '09:01',
          endTime: '10:00',
          title: 'One minute in future',
        })
      ).status,
      201,
    );

    const all = await timedApp.listBookings();
    const boundaryBooking = all.find((item) => item.title === 'Exact start boundary');
    const futureBooking = all.find((item) => item.title === 'One minute in future');

    const boundaryCancel = await timedApp.api(`/api/bookings/${boundaryBooking.id}/cancel`, 'PATCH', {
      scope: 'single',
    });
    assert.equal(boundaryCancel.status, 409);
    assert.match(boundaryCancel.body.error, /đã bắt đầu/i);

    const futureCancel = await timedApp.api(`/api/bookings/${futureBooking.id}/cancel`, 'PATCH', {
      scope: 'single',
    });
    assert.equal(futureCancel.status, 200);

    const reloaded = await timedApp.listBookings();
    assert.equal(reloaded.find((item) => item.id === boundaryBooking.id).status, 'booked');
    assert.equal(reloaded.find((item) => item.id === futureBooking.id).status, 'cancelled');
  });

  test('rejects cancelling following occurrences when target occurrence already started', async () => {
    const createResponse = await timedApp.book({
      roomId: 2,
      date: '2026-12-20',
      startTime: '07:30',
      endTime: '08:30',
      title: 'Started series',
      repeatWeekly: true,
      weeks: 3,
    });
    assert.equal(createResponse.status, 201);

    const seriesItems = (await timedApp.listBookings()).filter(
      (item) => item.title === 'Started series',
    );
    assert.equal(seriesItems.length, 3);

    const cancelResponse = await timedApp.api(`/api/bookings/${seriesItems[0].id}/cancel`, 'PATCH', {
      scope: 'following',
    });
    assert.equal(cancelResponse.status, 409);
    assert.match(cancelResponse.body.error, /đã bắt đầu/i);

    const reloadedSeries = (await timedApp.listBookings()).filter(
      (item) => item.title === 'Started series',
    );
    assert.deepEqual(
      reloadedSeries.map((item) => item.status),
      ['booked', 'booked', 'booked'],
    );
  });
});
