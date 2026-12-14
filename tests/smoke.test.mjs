import assert from 'node:assert/strict';
import { createServer } from '../src/server.mjs';

const server = createServer();

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
const baseUrl = `http://127.0.0.1:${address.port}`;

try {
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const healthJson = await healthRes.json();
  assert.equal(healthJson.ok, true);
  assert.equal(healthJson.project, 'P13-UstaTop');

  const htmlRes = await fetch(`${baseUrl}/`);
  assert.equal(htmlRes.status, 200);
  const html = await htmlRes.text();
  assert.ok(html.includes('UstaTop'));

  const acceptRes = await fetch(`${baseUrl}/api/listings/LST-101/accept`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ offerId: 'OFR-201', clientName: 'Aziz Rahimov' }),
  });
  assert.equal(acceptRes.status, 200);
  const acceptJson = await acceptRes.json();
  assert.equal(acceptJson.code, 'OFFER_ACCEPTED');
  assert.equal(acceptJson.listing.status, 'CLOSED');

  const closedOfferRes = await fetch(`${baseUrl}/api/listings/LST-101/offers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      masterId: 'MST-04',
      masterName: 'Usta Sardor Bekov',
      priceUzs: 260000,
      workScope: 'Sifonni almashtirish',
      startDate: '2026-12-15 16:00',
    }),
  });
  assert.equal(closedOfferRes.status, 409);
  const closedOfferJson = await closedOfferRes.json();
  assert.equal(closedOfferJson.code, 'LISTING_CLOSED');

  console.log(`SMOKE PASS | health=200 | accept=200 OFFER_ACCEPTED | closed_bid=409 LISTING_CLOSED`);
} finally {
  await new Promise((resolve) => server.close(resolve));
}
