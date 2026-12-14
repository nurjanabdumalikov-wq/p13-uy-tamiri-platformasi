import assert from 'node:assert/strict';
import { createDemoScenario } from '../src/domain/repairPlatform.mjs';

const results = [];

function runTest(id, title, fn) {
  try {
    const detail = fn();
    results.push({ id, title, status: 'PASS', detail });
    console.log(`PASS | ${id} | ${title} -> ${detail}`);
  } catch (error) {
    results.push({ id, title, status: 'FAIL', detail: error.message });
    console.error(`FAIL | ${id} | ${title} -> ${error.message}`);
    process.exitCode = 1;
  }
}

const platform = createDemoScenario();

runTest('T01', '3 ta taklif va eng tez ustani qabul qilish (200 · OFFER_ACCEPTED)', () => {
  const offers = platform.compareOffers('LST-101');
  assert.equal(offers.length, 3);

  const fastestOffer = offers.find((o) => o.isFastestStart);
  assert.ok(fastestOffer, 'Eng tez boshlay oladigan taklif topilishi kerak');
  assert.equal(fastestOffer.masterId, 'MST-01');

  const acceptRes = platform.acceptOffer({
    listingId: 'LST-101',
    offerId: fastestOffer.id,
    clientName: 'Aziz Rahimov',
  });

  assert.equal(acceptRes.ok, true);
  assert.equal(acceptRes.status, 200);
  assert.equal(acceptRes.code, 'OFFER_ACCEPTED');
  assert.equal(acceptRes.listing.status, 'CLOSED');
  assert.equal(acceptRes.acceptedOffer.status, 'ACCEPTED');

  const afterOffers = platform.compareOffers('LST-101');
  assert.equal(afterOffers.filter((o) => o.status === 'ACCEPTED').length, 1);
  assert.equal(afterOffers.filter((o) => o.status === 'NOT_SELECTED').length, 2);

  const clientCab = platform.getClientCabinet('Aziz Rahimov');
  const masterCab = platform.getMasterCabinet('MST-01');
  assert.equal(clientCab.agreedJobs.length, 1);
  assert.equal(masterCab.agreedJobs.length, 1);
  assert.equal(clientCab.agreedJobs[0].status, 'AGREED');
  assert.equal(masterCab.agreedJobs[0].status, 'AGREED');
  assert.equal(clientCab.jobHistory.length, 1);

  return `200 ${acceptRes.code} | listing=${acceptRes.listing.status} | agreed=${acceptRes.acceptedOffer.masterName}`;
});

runTest('T02', "Yopilgan e'longa 4-chi usta taklifi (409 · LISTING_CLOSED)", () => {
  const beforeCount = platform.compareOffers('LST-101').length;
  const rejectRes = platform.submitOffer({
    listingId: 'LST-101',
    masterId: 'MST-04',
    masterName: 'Usta Sardor Bekov',
    priceUzs: 260000,
    workScope: 'Sifonni almashtirish',
    startDate: '2026-12-15 16:00',
  });

  assert.equal(rejectRes.ok, false);
  assert.equal(rejectRes.status, 409);
  assert.equal(rejectRes.code, 'LISTING_CLOSED');
  assert.equal(platform.compareOffers('LST-101').length, beforeCount);
  assert.equal(platform.getSnapshot().jobHistory.length, 1);

  return `409 ${rejectRes.code} | offersCount=${beforeCount} (unchanged)`;
});

runTest('T03', "Ochiq e'longa bir ustaning takroriy taklifi (409 · DUPLICATE_OFFER)", () => {
  const newLst = platform.createListing({
    id: 'LST-102',
    clientName: 'Aziz Rahimov',
    title: 'Hammom kranini almashtirish',
    description: 'Kran kartriji ishdan chiqqan.',
    district: 'Yunusobod tumani',
    deadlineDate: '2026-12-20',
  });
  assert.equal(newLst.status, 201);

  const firstBid = platform.submitOffer({
    listingId: 'LST-102',
    masterId: 'MST-05',
    masterName: 'Usta Dilshod Nazarov',
    priceUzs: 180000,
    workScope: 'Kartrijni almashtirish',
    startDate: '2026-12-16 10:00',
  });
  assert.equal(firstBid.status, 201);

  const dupBid = platform.submitOffer({
    listingId: 'LST-102',
    masterId: 'MST-05',
    masterName: 'Usta Dilshod Nazarov',
    priceUzs: 170000,
    workScope: 'Qayta taklif',
    startDate: '2026-12-16 12:00',
  });

  assert.equal(dupBid.ok, false);
  assert.equal(dupBid.status, 409);
  assert.equal(dupBid.code, 'DUPLICATE_OFFER');

  return `409 ${dupBid.code}`;
});

runTest('T04', "Yopilgan e'londa ikkinchi taklifni qabul qilishga urinish (409 · LISTING_CLOSED)", () => {
  const secondAccept = platform.acceptOffer({
    listingId: 'LST-101',
    offerId: 'OFR-202',
    clientName: 'Aziz Rahimov',
  });

  assert.equal(secondAccept.ok, false);
  assert.equal(secondAccept.status, 409);
  assert.equal(secondAccept.code, 'LISTING_CLOSED');
  assert.equal(platform.getSnapshot().jobHistory.length, 1);

  return `409 ${secondAccept.code} | single-winner preserved`;
});

console.log(`\nSummary: ${results.filter((r) => r.status === 'PASS').length}/${results.length} tests passed`);
