export const ALLOWED_CATEGORY = 'Santexnika';

export const DEFAULT_PIPE_LEAK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 200" role="img" aria-label="Oshxona quvuri va sifon oqishi">
  <rect width="360" height="200" rx="14" fill="#F1F5F9"/>
  <rect x="24" y="18" width="312" height="28" rx="6" fill="#CBD5E1"/>
  <rect x="144" y="46" width="72" height="20" rx="4" fill="#94A3B8"/>
  <path d="M168 66 v38 c0 24 38 24 38 0 v-12 h34 v28 h-20" fill="none" stroke="#475569" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="155" y="88" width="26" height="10" rx="3" fill="#0F766E"/>
  <path d="M168 118 c-8 14 -10 22 0 30 c10 -8 8 -16 0 -30z" fill="#0284C7"/>
  <path d="M190 132 c-6 10 -7 16 0 22 c7 -6 6 -12 0 -22z" fill="#38BDF8"/>
  <ellipse cx="176" cy="174" rx="58" ry="10" fill="#BAE6FD"/>
  <rect x="24" y="156" width="110" height="26" rx="6" fill="#FEF2F2" stroke="#FECACA"/>
  <text x="34" y="173" font-family="Segoe UI, sans-serif" font-size="11" font-weight="600" fill="#B91C1C">Sifon bo'g'ini oqmoqda</text>
</svg>
`.trim();

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export class RepairPlatform {
  constructor() {
    this.listings = [];
    this.offers = [];
    this.jobHistory = [];
    this.listingSeq = 100;
    this.offerSeq = 200;
    this.historySeq = 300;
  }

  createListing({
    id,
    clientName,
    title,
    description,
    photoSvg = DEFAULT_PIPE_LEAK_SVG,
    district,
    deadlineDate,
    category = ALLOWED_CATEGORY,
  }) {
    if (category !== ALLOWED_CATEGORY) {
      return {
        ok: false,
        status: 400,
        code: 'INVALID_CATEGORY',
        error: `Birinchi relizda faqat "${ALLOWED_CATEGORY}" xizmat toifasi qo‘llab-quvvatlanadi.`,
      };
    }

    if (!clientName?.trim() || !title?.trim() || !description?.trim() || !district?.trim() || !deadlineDate?.trim()) {
      return {
        ok: false,
        status: 400,
        code: 'VALIDATION_ERROR',
        error: 'Mijoz ismi, muammo tavsifi, hudud va muddat to‘liq kiritilishi shart.',
      };
    }

    this.listingSeq += 1;
    const listing = {
      id: id || `LST-${this.listingSeq}`,
      clientName: clientName.trim(),
      category: ALLOWED_CATEGORY,
      title: title.trim(),
      description: description.trim(),
      photoSvg,
      district: district.trim(),
      deadlineDate: deadlineDate.trim(),
      status: 'OPEN',
      acceptedOfferId: null,
      createdAt: '2026-12-14T10:00:00+05:00',
      closedAt: null,
    };

    this.listings.push(listing);
    return {
      ok: true,
      status: 201,
      code: 'LISTING_CREATED',
      listing: clone(listing),
    };
  }

  submitOffer({
    id,
    listingId,
    masterId,
    masterName,
    priceUzs,
    workScope,
    startDate,
    experienceYears = 5,
    rating = 4.8,
  }) {
    const listing = this.listings.find((item) => item.id === listingId);
    if (!listing) {
      return {
        ok: false,
        status: 404,
        code: 'LISTING_NOT_FOUND',
        error: 'Ko‘rsatilgan e’lon topilmadi.',
      };
    }

    // Rule B01: Closed listing rejects any new offers with explicit reason + next action
    if (listing.status !== 'OPEN') {
      return {
        ok: false,
        status: 409,
        code: 'LISTING_CLOSED',
        error: 'Bu e’lon yopilgan: mijoz allaqachon usta tanlagan.',
        nextAction: 'Ochiq e’lonlar ro‘yxatiga qaytib, boshqa buyurtmaga taklif bering.',
      };
    }

    // Rule B03: Prevent duplicate offer from the same master on the same listing
    const existingOffer = this.offers.find(
      (offer) => offer.listingId === listingId && offer.masterId === masterId,
    );
    if (existingOffer) {
      return {
        ok: false,
        status: 409,
        code: 'DUPLICATE_OFFER',
        error: 'Siz ushbu e’longa allaqachon taklif yuborgansiz.',
        nextAction: 'Mavjud taklif holatini Usta kabinetida kuzating.',
      };
    }

    const numericPrice = Number(priceUzs);
    if (!masterId?.trim() || !masterName?.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0 || !workScope?.trim() || !startDate?.trim()) {
      return {
        ok: false,
        status: 400,
        code: 'VALIDATION_ERROR',
        error: 'Usta, narx (> 0), ish tarkibi va boshlash sanasi to‘g‘ri kiritilishi shart.',
      };
    }

    this.offerSeq += 1;
    const offer = {
      id: id || `OFR-${this.offerSeq}`,
      listingId,
      masterId: masterId.trim(),
      masterName: masterName.trim(),
      priceUzs: numericPrice,
      workScope: workScope.trim(),
      startDate: startDate.trim(),
      experienceYears,
      rating,
      status: 'PENDING',
      submittedAt: '2026-12-14T11:00:00+05:00',
    };

    this.offers.push(offer);
    return {
      ok: true,
      status: 201,
      code: 'OFFER_CREATED',
      offer: clone(offer),
    };
  }

  compareOffers(listingId) {
    const listingOffers = this.offers.filter((item) => item.listingId === listingId);
    if (listingOffers.length === 0) {
      return [];
    }

    const earliestStart = listingOffers.reduce(
      (min, item) => (item.startDate < min ? item.startDate : min),
      listingOffers[0].startDate,
    );
    const lowestPrice = listingOffers.reduce(
      (min, item) => (item.priceUzs < min ? item.priceUzs : min),
      listingOffers[0].priceUzs,
    );

    return listingOffers.map((item) => ({
      ...clone(item),
      isFastestStart: item.startDate === earliestStart,
      isLowestPrice: item.priceUzs === lowestPrice,
    }));
  }

  acceptOffer({ listingId, offerId, clientName }) {
    const listing = this.listings.find((item) => item.id === listingId);
    if (!listing) {
      return {
        ok: false,
        status: 404,
        code: 'LISTING_NOT_FOUND',
        error: 'E’lon topilmadi.',
      };
    }

    if (clientName && listing.clientName !== clientName) {
      return {
        ok: false,
        status: 403,
        code: 'FORBIDDEN_CLIENT',
        error: 'Faqat e’lon egasi taklifni qabul qila oladi.',
      };
    }

    // Rule B01 / B02: Only one offer can be accepted; subsequent accepts on closed listing fail
    if (listing.status !== 'OPEN') {
      return {
        ok: false,
        status: 409,
        code: 'LISTING_CLOSED',
        error: 'Bu e’lon allaqachon yopilgan va usta tanlangan.',
        nextAction: 'Kelishilgan ish tafsilotini Ish tarixida ko‘ring.',
      };
    }

    const targetOffer = this.offers.find(
      (item) => item.id === offerId && item.listingId === listingId,
    );
    if (!targetOffer) {
      return {
        ok: false,
        status: 404,
        code: 'OFFER_NOT_FOUND',
        error: 'Tanlangan taklif ushbu e’lon uchun topilmadi.',
      };
    }

    const agreedAt = '2026-12-14T14:20:00+05:00';
    for (const offer of this.offers) {
      if (offer.listingId === listingId) {
        offer.status = offer.id === offerId ? 'ACCEPTED' : 'NOT_SELECTED';
      }
    }

    listing.status = 'CLOSED';
    listing.acceptedOfferId = offerId;
    listing.closedAt = agreedAt;

    this.historySeq += 1;
    const historyEntry = {
      id: `JOB-${this.historySeq}`,
      listingId: listing.id,
      listingTitle: listing.title,
      category: listing.category,
      district: listing.district,
      clientName: listing.clientName,
      offerId: targetOffer.id,
      masterId: targetOffer.masterId,
      masterName: targetOffer.masterName,
      priceUzs: targetOffer.priceUzs,
      workScope: targetOffer.workScope,
      startDate: targetOffer.startDate,
      status: 'AGREED',
      agreedAt,
    };
    this.jobHistory.push(historyEntry);

    return {
      ok: true,
      status: 200,
      code: 'OFFER_ACCEPTED',
      listing: clone(listing),
      acceptedOffer: clone(targetOffer),
      historyEntry: clone(historyEntry),
    };
  }

  getClientCabinet(clientName) {
    const listings = this.listings
      .filter((item) => item.clientName === clientName)
      .map((listing) => ({
        ...clone(listing),
        offers: this.compareOffers(listing.id),
      }));
    const agreedJobs = this.jobHistory
      .filter((job) => job.clientName === clientName)
      .map(clone);

    return {
      clientName,
      listings,
      agreedJobs,
      jobHistory: clone(this.jobHistory.filter((job) => job.clientName === clientName)),
    };
  }

  getMasterCabinet(masterId) {
    const openListings = this.listings
      .filter((item) => item.status === 'OPEN')
      .map(clone);
    const myOffers = this.offers
      .filter((offer) => offer.masterId === masterId)
      .map((offer) => {
        const listing = this.listings.find((item) => item.id === offer.listingId);
        return {
          ...clone(offer),
          listingTitle: listing?.title || '',
          listingStatus: listing?.status || 'UNKNOWN',
        };
      });
    const agreedJobs = this.jobHistory
      .filter((job) => job.masterId === masterId)
      .map(clone);

    return {
      masterId,
      openListings,
      myOffers,
      agreedJobs,
    };
  }

  getSnapshot() {
    return {
      category: ALLOWED_CATEGORY,
      listings: this.listings.map((listing) => ({
        ...clone(listing),
        offers: this.compareOffers(listing.id),
      })),
      jobHistory: clone(this.jobHistory),
    };
  }
}

export function createDemoScenario() {
  const platform = new RepairPlatform();

  const listingRes = platform.createListing({
    id: 'LST-101',
    clientName: 'Aziz Rahimov',
    category: ALLOWED_CATEGORY,
    title: 'Oshxona quvuri va sifon oqishini bartaraf etish',
    description:
      'Oshxona rakovinasi ostidagi sifon bo‘g‘inidan suv tomchilamoqda. Qistirma yoki sifonni almashtirib, bosim ostida tekshirish kerak.',
    district: 'Chilonzor tumani, 12-mavze',
    deadlineDate: '2026-12-18',
  });

  const listingId = listingRes.listing.id;

  platform.submitOffer({
    id: 'OFR-201',
    listingId,
    masterId: 'MST-01',
    masterName: 'Usta Rustam Karimov',
    priceUzs: 280000,
    workScope: 'Sifon va rezina qistirmani to‘liq almashtirish, 15 daqiqa bosim testi, 6 oy kafolat',
    startDate: '2026-12-15 09:00',
    experienceYears: 8,
    rating: 4.9,
  });

  platform.submitOffer({
    id: 'OFR-202',
    listingId,
    masterId: 'MST-02',
    masterName: 'Usta Jamshid Alimov',
    priceUzs: 240000,
    workScope: 'Eski qistirmani almashtirish va germetik bilan zichlash',
    startDate: '2026-12-17 14:00',
    experienceYears: 5,
    rating: 4.7,
  });

  platform.submitOffer({
    id: 'OFR-203',
    listingId,
    masterId: 'MST-03',
    masterName: 'Usta Bobur Toshmatov',
    priceUzs: 350000,
    workScope: 'Yangi latun sifon o‘rnatish, quvur ulash va tozalash ishlari',
    startDate: '2026-12-16 11:00',
    experienceYears: 10,
    rating: 4.8,
  });

  return platform;
}
