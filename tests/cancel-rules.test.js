import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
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
