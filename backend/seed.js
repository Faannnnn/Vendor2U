export const UMS_LANDMARKS = [
  { id: 'fki', name: 'Faculty of Computing & Informatics (FKI)', short: 'FKI', lat: 6.0338, lng: 116.1207 },
  { id: 'lib', name: 'Perpustakaan UMS (Library)', short: 'Library', lat: 6.0355, lng: 116.1194 },
  { id: 'dc', name: 'Dewan Canselor UMS', short: 'Dewan Canselor', lat: 6.0367, lng: 116.1186 },
  { id: 'anjung', name: 'Anjung Siswa (Student Centre)', short: 'Anjung Siswa', lat: 6.0372, lng: 116.1173 },
  { id: 'fkj', name: 'Faculty of Engineering (FKJ)', short: 'FKJ', lat: 6.0342, lng: 116.1158 },
  { id: 'fssa', name: 'Faculty of Science & Natural Resources (FSSA)', short: 'FSSA', lat: 6.0385, lng: 116.1225 },
  { id: 'kkab', name: 'Kolej Kediaman AB / CD', short: 'KKAB/CD', lat: 6.0401, lng: 116.1145 },
  { id: 'kke', name: 'Kolej Kediaman E (Tun Mustapha)', short: 'KKE', lat: 6.0422, lng: 116.1210 },
  { id: 'pusat-islam', name: 'Pusat Islam UMS', short: 'Pusat Islam', lat: 6.0390, lng: 116.1180 },
  { id: 'odec', name: 'ODEC Beach Waterfront', short: 'ODEC', lat: 6.0448, lng: 116.1105 }
];

function defaultModeration(overrides = {}) {
  return {
    state: 'Active',
    reason: null,
    suspendedUntil: null,
    flagged: false,
    flagClearedAt: null,
    updatedAt: new Date().toISOString(),
    updatedBy: null,
    ...overrides
  };
}

export function createInitialData() {
  const now = Date.now();
  const min = 60 * 1000;
  const hr = 60 * min;

  return {
    users: [
      {
        id: 'u-buyer-1',
        name: 'Aisyah Rahman',
        email: 'aisyah@ums.edu.my',
        password: 'password123',
        role: 'buyer',
        phone: '+60128812340',
        whatsapp: '60128812340',
        handle: '@aisyah_fki',
        faculty: 'FKI',
        createdAt: new Date(now - 10 * 24 * hr).toISOString()
      },
      {
        id: 'u-seller-hamizan',
        name: 'Hamizan (S2-05)',
        email: 'hamizan@ums.edu.my',
        password: 'password123',
        role: 'seller',
        phone: '+60138849201',
        whatsapp: '60138849201',
        handle: '@hamizan_bites',
        faculty: 'Anjung Siswa',
        createdAt: new Date(now - 14 * 24 * hr).toISOString()
      },
      {
        id: 'u-seller-2',
        name: 'Mei Ling Craft Club',
        email: 'meiling@ums.edu.my',
        password: 'password123',
        role: 'seller',
        phone: '+60145529012',
        whatsapp: '60145529012',
        handle: '@meiling_crafts',
        faculty: 'FSSA',
        createdAt: new Date(now - 12 * 24 * hr).toISOString()
      },
      {
        id: 'u-seller-3',
        name: 'Farid Kitchenette',
        email: 'farid@ums.edu.my',
        password: 'password123',
        role: 'seller',
        phone: '+60198817263',
        whatsapp: '60198817263',
        handle: '@farid_kopi',
        faculty: 'FKJ',
        createdAt: new Date(now - 7 * 24 * hr).toISOString()
      },
      {
        id: 'u-admin-1',
        name: 'V2U Moderator',
        email: 'admin@vendor2u.my',
        password: 'password123',
        role: 'mod',
        phone: '+60110000999',
        whatsapp: '60110000999',
        handle: '@v2u_mod',
        faculty: 'KT34302 Team',
        createdAt: new Date(now - 30 * 24 * hr).toISOString()
      }
    ],
    listings: [
      {
        id: 'lst-1',
        sellerId: 'u-seller-hamizan',
        sellerName: 'Hamizan (S2-05)',
        sellerPhone: '+60138849201',
        sellerWhatsapp: '60138849201',
        sellerHandle: '@hamizan_bites',
        mode: 'live',
        category: 'Food Stall',
        title: 'Japanese Mochi & Nasi Lemak Ayam Berempah',
        description:
          'Freshly packed Matcha & Strawberry Mochi plus hot Nasi Lemak Ayam Berempah at Anjung Siswa. Stock updated live per item!',
        price: 5.5,
        status: 'Active',
        locationName: 'Anjung Siswa Entrance (Next to ATM)',
        landmarkId: 'anjung',
        lat: 6.0372,
        lng: 116.1173,
        operatingHours: '11:30 AM – 3:30 PM',
        locationNotes: 'Blue folding table under the shaded walkway near Bank Islam ATM.',
        durationMinutes: 240,
        expiresAt: new Date(now + 3.2 * hr).toISOString(),
        lastUpdatedAt: new Date(now - 3 * min).toISOString(),
        createdAt: new Date(now - 45 * min).toISOString(),
        boostedUntil: new Date(now + 1.5 * hr).toISOString(),
        boostTier: 'RM 2 Peak (3h)',
        imageUrl: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80',
        followers: ['u-buyer-1'],
        items: [
          { id: 'itm-lst1-mochi', name: 'Matcha Mochi (box of 3)', price: 6.0, stock: 5, isAvailable: true },
          { id: 'itm-lst1-nasi', name: 'Nasi Lemak Ayam Berempah', price: 5.5, stock: 8, isAvailable: true }
        ],
        moderation: defaultModeration({ updatedAt: new Date(now - 3 * min).toISOString() })
      },
      {
        id: 'lst-7',
        sellerId: 'u-seller-3',
        sellerName: 'Farid Kitchenette',
        sellerPhone: '+60198817263',
        sellerWhatsapp: '60198817263',
        sellerHandle: '@farid_kopi',
        mode: 'live',
        category: 'Pop-up Booth',
        title: 'Gula Apong Teh Ais Kaw Cart',
        description: 'Sarawak Gula Apong Teh Ais Kaw & Cincau Susu. Co-located inside Anjung Siswa!',
        price: 4.0,
        status: 'Active',
        locationName: 'Anjung Siswa Courtyard (4m from ATM)',
        landmarkId: 'anjung',
        lat: 6.03722,
        lng: 116.11733,
        operatingHours: '11:00 AM – 4:00 PM',
        locationNotes: 'Portable drink cart beside the Anjung Siswa noticeboard.',
        durationMinutes: 240,
        expiresAt: new Date(now + 2.5 * hr).toISOString(),
        lastUpdatedAt: new Date(now - 6 * min).toISOString(),
        createdAt: new Date(now - 50 * min).toISOString(),
        boostedUntil: null,
        boostTier: null,
        imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80',
        followers: [],
        items: [
          { id: 'itm-lst7-teh', name: 'Gula Apong Teh Ais Kaw', price: 4.0, stock: 10, isAvailable: true },
          { id: 'itm-lst7-cincau', name: 'Cincau Susu Gula Melaka', price: 3.5, stock: 0, isAvailable: false }
        ],
        moderation: defaultModeration({ updatedAt: new Date(now - 6 * min).toISOString() })
      },
      {
        id: 'lst-8',
        sellerId: 'u-seller-2',
        sellerName: 'Mei Ling Craft Club',
        sellerPhone: '+60145529012',
        sellerWhatsapp: '60145529012',
        sellerHandle: '@meiling_crafts',
        mode: 'live',
        category: 'Pop-up Booth',
        title: 'Beaded Keychain Booth',
        description: 'Handwoven Borneo keychains & rattan phone straps outside Anjung Siswa.',
        price: 8.0,
        status: 'Active',
        locationName: 'Anjung Siswa Porch (3m from ATM)',
        landmarkId: 'anjung',
        lat: 6.03718,
        lng: 116.11728,
        operatingHours: '10:30 AM – 3:00 PM',
        locationNotes: 'Small craft table next to the main steps.',
        durationMinutes: 240,
        expiresAt: new Date(now + 2.1 * hr).toISOString(),
        lastUpdatedAt: new Date(now - 9 * min).toISOString(),
        createdAt: new Date(now - 60 * min).toISOString(),
        boostedUntil: null,
        boostTier: null,
        imageUrl: 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=600&q=80',
        followers: [],
        items: [
          { id: 'itm-lst8-keychain', name: 'Borneo Bead Keychain', price: 8.0, stock: 1, isAvailable: true },
          { id: 'itm-lst8-strap', name: 'Rattan Phone Strap', price: 10.0, stock: 4, isAvailable: true }
        ],
        moderation: defaultModeration({ updatedAt: new Date(now - 9 * min).toISOString() })
      },
      {
        id: 'lst-2',
        sellerId: 'u-seller-3',
        sellerName: 'Farid Kitchenette',
        sellerPhone: '+60198817263',
        sellerWhatsapp: '60198817263',
        sellerHandle: '@farid_kopi',
        mode: 'live',
        category: 'Pop-up Booth',
        title: 'Iced Matcha Latte & Cold Brew',
        description: 'Cold brew matcha & classic iced latte at FKI Foyer. Bring your own tumbler for RM 0.50 off!',
        price: 4.5,
        status: 'Active',
        locationName: 'FKI Foyer (Ground Floor)',
        landmarkId: 'fki',
        lat: 6.0338,
        lng: 116.1207,
        operatingHours: '12:00 PM – 4:00 PM',
        locationNotes: 'Right outside FKI Lecture Hall 2.',
        durationMinutes: 180,
        expiresAt: new Date(now + 1.8 * hr).toISOString(),
        lastUpdatedAt: new Date(now - 7 * min).toISOString(),
        createdAt: new Date(now - 70 * min).toISOString(),
        boostedUntil: null,
        boostTier: null,
        imageUrl: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=80',
        followers: [],
        items: [
          { id: 'itm-lst2-matcha', name: 'Iced Matcha Latte', price: 4.5, stock: 2, isAvailable: true },
          { id: 'itm-lst2-coldbrew', name: 'Gula Apong Cold Brew', price: 5.0, stock: 4, isAvailable: true }
        ],
        moderation: defaultModeration({ updatedAt: new Date(now - 7 * min).toISOString() })
      },
      {
        id: 'lst-3',
        sellerId: 'u-seller-2',
        sellerName: 'Mei Ling Craft Club',
        sellerPhone: '+60145529012',
        sellerWhatsapp: '60145529012',
        sellerHandle: '@meiling_crafts',
        mode: 'live',
        category: 'Pop-up Booth',
        title: 'FSSA Charity Pop-Up: Takoyaki & Korean Corn Dogs',
        description: 'Club fundraising booth for Science Week. Hot takoyaki (6 pcs) & mozzarella corn dogs made fresh on site.',
        price: 7.0,
        status: 'Active',
        locationName: 'Dewan Canselor Plaza',
        landmarkId: 'dc',
        lat: 6.0367,
        lng: 116.1186,
        operatingHours: '10:00 AM – 5:00 PM',
        locationNotes: 'White canopy tent #3 facing the fountain.',
        durationMinutes: 300,
        expiresAt: new Date(now + 4.0 * hr).toISOString(),
        lastUpdatedAt: new Date(now - 52 * min).toISOString(),
        createdAt: new Date(now - 90 * min).toISOString(),
        boostedUntil: null,
        boostTier: null,
        imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80',
        followers: [],
        items: [
          { id: 'itm-lst3-tako', name: 'Takoyaki (6 pcs)', price: 7.0, stock: 12, isAvailable: true },
          { id: 'itm-lst3-corndog', name: 'Mozzarella Corn Dog', price: 6.5, stock: 8, isAvailable: true }
        ],
        moderation: defaultModeration({
          flagged: true,
          updatedAt: new Date(now - 52 * min).toISOString()
        })
      },
      {
        id: 'lst-4',
        sellerId: 'u-seller-3',
        sellerName: 'Farid Kitchenette',
        sellerPhone: '+60198817263',
        sellerWhatsapp: '60198817263',
        sellerHandle: '@farid_kopi',
        mode: 'live',
        category: 'Food Stall',
        title: 'Spicy Korean Ramen Bowl & Crispy Chicken',
        description: 'Morning batch sold out fast! Next batch restocking tomorrow.',
        price: 8.0,
        status: 'Active',
        locationName: 'FKJ Walkway',
        landmarkId: 'fkj',
        lat: 6.0342,
        lng: 116.1158,
        operatingHours: '11:00 AM – 2:30 PM',
        locationNotes: 'Near FKJ Block B stairs.',
        durationMinutes: 120,
        expiresAt: new Date(now + 0.9 * hr).toISOString(),
        lastUpdatedAt: new Date(now - 11 * min).toISOString(),
        createdAt: new Date(now - 110 * min).toISOString(),
        boostedUntil: null,
        boostTier: null,
        imageUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80',
        followers: ['u-buyer-1'],
        items: [
          { id: 'itm-lst4-ramen', name: 'Spicy Korean Ramen Bowl', price: 8.0, stock: 0, isAvailable: false },
          { id: 'itm-lst4-chicken', name: 'Crispy Chicken Pop', price: 6.0, stock: 0, isAvailable: false }
        ],
        moderation: defaultModeration({ updatedAt: new Date(now - 11 * min).toISOString() })
      },
      {
        id: 'lst-5',
        sellerId: 'u-seller-2',
        sellerName: 'Mei Ling Craft Club',
        sellerPhone: '+60145529012',
        sellerWhatsapp: '60145529012',
        sellerHandle: '@meiling_crafts',
        mode: 'passive',
        category: 'Handmade',
        title: 'Sabah-Inspired Beaded Student ID Lanyards',
        description: 'Handwoven Borneo-motif beadwork lanyards for UMS matric cards. Custom colour requests via in-app chat.',
        price: 12.0,
        status: 'Active',
        locationName: 'Perpustakaan UMS Main Lobby (Meetup)',
        landmarkId: 'lib',
        lat: 6.0355,
        lng: 116.1194,
        operatingHours: 'Mon–Fri, 9:00 AM – 5:00 PM (Meetup)',
        locationNotes: 'Meetup at Library ground floor benches after class.',
        durationMinutes: null,
        expiresAt: new Date(now + 14 * 24 * hr).toISOString(),
        lastUpdatedAt: new Date(now - 2 * hr).toISOString(),
        createdAt: new Date(now - 2 * 24 * hr).toISOString(),
        boostedUntil: null,
        boostTier: null,
        imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=80',
        followers: [],
        items: [
          { id: 'itm-lst5-lanyard', name: 'Beaded Student ID Lanyard', price: 12.0, stock: 8, isAvailable: true },
          { id: 'itm-lst5-cardholder', name: 'Woven Matric Card Sleeve', price: 9.0, stock: 5, isAvailable: true }
        ],
        moderation: defaultModeration({ updatedAt: new Date(now - 2 * hr).toISOString() })
      },
      {
        id: 'lst-6',
        sellerId: 'u-seller-hamizan',
        sellerName: 'Hamizan (S2-05)',
        sellerPhone: '+60138849201',
        sellerWhatsapp: '60138849201',
        sellerHandle: '@hamizan_bites',
        mode: 'passive',
        category: 'Second-hand',
        title: 'Casio fx-570EX Scientific Calculator + Notes',
        description: 'Lightly used for 2 semesters, 100% working, battery fresh. Includes bound KT34302 study notes.',
        price: 48.0,
        status: 'Active',
        locationName: 'Kolej Kediaman AB Cafe (Meetup)',
        landmarkId: 'kkab',
        lat: 6.0401,
        lng: 116.1145,
        operatingHours: 'Evenings 6:00 PM – 9:30 PM',
        locationNotes: 'Can pass at KKAB cafe or FKI lobby.',
        durationMinutes: null,
        expiresAt: new Date(now + 21 * 24 * hr).toISOString(),
        lastUpdatedAt: new Date(now - 5 * hr).toISOString(),
        createdAt: new Date(now - 3 * 24 * hr).toISOString(),
        boostedUntil: null,
        boostTier: null,
        imageUrl: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=600&q=80',
        followers: [],
        items: [
          { id: 'itm-lst6-calc', name: 'Casio fx-570EX Calculator', price: 48.0, stock: 1, isAvailable: true }
        ],
        moderation: defaultModeration({ updatedAt: new Date(now - 5 * hr).toISOString() })
      },
      {
        id: 'lst-9',
        sellerId: 'u-seller-3',
        sellerName: 'Farid Kitchenette',
        sellerPhone: '+60198817263',
        sellerWhatsapp: '60198817263',
        sellerHandle: '@farid_kopi',
        mode: 'live',
        category: 'Food Stall',
        title: 'Kuih Cincin & Amplang Packs',
        description: 'Traditional Sabah snacks packed for evening tea.',
        price: 5.0,
        status: 'Active',
        locationName: 'Pusat Islam UMS Walkway',
        landmarkId: 'pusat-islam',
        lat: 6.039,
        lng: 116.118,
        operatingHours: '4:00 PM – 6:30 PM',
        locationNotes: 'Near Pusat Islam parking bay.',
        durationMinutes: 180,
        expiresAt: new Date(now + 4 * hr).toISOString(),
        lastUpdatedAt: new Date(now - 35 * min).toISOString(),
        createdAt: new Date(now - 4 * hr).toISOString(),
        boostedUntil: null,
        boostTier: null,
        imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80',
        followers: [],
        items: [
          { id: 'itm-lst9-kuih', name: 'Kuih Cincin Pack', price: 5.0, stock: 7, isAvailable: true },
          { id: 'itm-lst9-amplang', name: 'Sabah Amplang Ikan', price: 6.0, stock: 5, isAvailable: true }
        ],
        moderation: defaultModeration({
          state: 'Hidden',
          reason: 'Awaiting halal snack packaging label check',
          updatedAt: new Date(now - 20 * min).toISOString(),
          updatedBy: 'u-admin-1'
        })
      }
    ],
    reservations: [
      {
        id: 'res-1',
        listingId: 'lst-1',
        listingTitle: 'Japanese Mochi & Nasi Lemak Ayam Berempah',
        buyerId: 'u-buyer-1',
        buyerName: 'Aisyah Rahman',
        buyerPhone: '+60128812340',
        sellerId: 'u-seller-hamizan',
        items: [{ itemId: 'itm-lst1-mochi', name: 'Matcha Mochi (box of 3)', qty: 2, price: 6.0 }],
        quantity: 2,
        pickupSlot: '1:00 PM – 1:15 PM',
        note: '2x Matcha Mochi please!',
        status: 'Pending',
        createdAt: new Date(now - 12 * min).toISOString()
      }
    ],
    enquiries: [
      {
        id: 'enq-1',
        listingId: 'lst-1',
        listingTitle: 'Japanese Mochi & Nasi Lemak Ayam Berempah',
        buyerId: 'u-buyer-1',
        buyerName: 'Aisyah Rahman',
        sellerId: 'u-seller-hamizan',
        message: 'Hi Hamizan! Still have Matcha Mochi left?',
        reply: 'Yes! Still 5 boxes left at Anjung Siswa.',
        createdAt: new Date(now - 20 * min).toISOString()
      }
    ],
    chats: [
      {
        id: 'chat-seed-1',
        listingId: 'lst-1',
        stallName: 'Japanese Mochi & Nasi Lemak Ayam Berempah',
        buyerId: 'u-buyer-1',
        buyerName: 'Aisyah Rahman',
        buyerHandle: '@aisyah_fki',
        sellerId: 'u-seller-hamizan',
        sellerName: 'Hamizan (S2-05)',
        sellerHandle: '@hamizan_bites',
        itemContext: [
          {
            items: [{ itemId: 'itm-lst1-mochi', name: 'Matcha Mochi (box of 3)', qty: 1, price: 6.0 }],
            addedAt: new Date(now - 22 * min).toISOString()
          }
        ],
        messages: [
          {
            id: 'msg-seed-1',
            senderId: 'u-buyer-1',
            senderName: 'Aisyah Rahman',
            senderRole: 'buyer',
            body: 'Hi Hamizan! Still have Matcha Mochi left?',
            createdAt: new Date(now - 20 * min).toISOString()
          },
          {
            id: 'msg-seed-2',
            senderId: 'u-seller-hamizan',
            senderName: 'Hamizan (S2-05)',
            senderRole: 'seller',
            body: 'Yes! Still 5 boxes left at Anjung Siswa. Want me to hold 1?',
            createdAt: new Date(now - 4 * min).toISOString()
          }
        ],
        createdAt: new Date(now - 22 * min).toISOString(),
        lastMessageAt: new Date(now - 4 * min).toISOString(),
        readAt: {
          'u-buyer-1': new Date(now - 15 * min).toISOString(),
          'u-seller-hamizan': new Date(now - 4 * min).toISOString()
        }
      },
      {
        id: 'chat-seed-2',
        listingId: 'lst-2',
        stallName: 'Iced Matcha Latte & Cold Brew',
        buyerId: 'u-buyer-1',
        buyerName: 'Aisyah Rahman',
        buyerHandle: '@aisyah_fki',
        sellerId: 'u-seller-3',
        sellerName: 'Farid Kitchenette',
        sellerHandle: '@farid_kopi',
        itemContext: [
          {
            items: [{ itemId: 'itm-lst2-matcha', name: 'Iced Matcha Latte', qty: 1, price: 4.5 }],
            addedAt: new Date(now - 95 * min).toISOString()
          }
        ],
        messages: [
          {
            id: 'msg-seed-3',
            senderId: 'u-buyer-1',
            senderName: 'Aisyah Rahman',
            senderRole: 'buyer',
            body: 'Can I bring my own tumbler for the RM 0.50 discount?',
            createdAt: new Date(now - 94 * min).toISOString()
          },
          {
            id: 'msg-seed-4',
            senderId: 'u-seller-3',
            senderName: 'Farid Kitchenette',
            senderRole: 'seller',
            body: 'Sure, just pass it at FKI Foyer!',
            createdAt: new Date(now - 88 * min).toISOString()
          }
        ],
        createdAt: new Date(now - 95 * min).toISOString(),
        lastMessageAt: new Date(now - 88 * min).toISOString(),
        readAt: {
          'u-buyer-1': new Date(now - 80 * min).toISOString(),
          'u-seller-3': new Date(now - 88 * min).toISOString()
        }
      },
      {
        id: 'chat-seed-3',
        listingId: 'lst-5',
        stallName: 'Sabah-Inspired Beaded Student ID Lanyards',
        buyerId: 'u-buyer-1',
        buyerName: 'Aisyah Rahman',
        buyerHandle: '@aisyah_fki',
        sellerId: 'u-seller-2',
        sellerName: 'Mei Ling Craft Club',
        sellerHandle: '@meiling_crafts',
        itemContext: [
          {
            items: [{ itemId: 'itm-lst5-lanyard', name: 'Beaded Student ID Lanyard', qty: 1, price: 12.0 }],
            addedAt: new Date(now - 5 * hr).toISOString()
          }
        ],
        messages: [
          {
            id: 'msg-seed-5',
            senderId: 'u-buyer-1',
            senderName: 'Aisyah Rahman',
            senderRole: 'buyer',
            body: 'Do you have teal & gold bead colours?',
            createdAt: new Date(now - 5 * hr).toISOString()
          },
          {
            id: 'msg-seed-6',
            senderId: 'u-seller-2',
            senderName: 'Mei Ling Craft Club',
            senderRole: 'seller',
            body: 'Yes we do! Meetup at Library lobby tomorrow at 2 PM works.',
            createdAt: new Date(now - 4.5 * hr).toISOString()
          }
        ],
        createdAt: new Date(now - 5 * hr).toISOString(),
        lastMessageAt: new Date(now - 4.5 * hr).toISOString(),
        readAt: {
          'u-buyer-1': new Date(now - 4 * hr).toISOString(),
          'u-seller-2': new Date(now - 4.5 * hr).toISOString()
        }
      }
    ],
    reports: [
      {
        id: 'rep-1',
        listingId: 'lst-3',
        listingTitle: 'FSSA Charity Pop-Up: Takoyaki & Korean Corn Dogs',
        reporterId: 'u-buyer-1',
        reporterName: 'Aisyah Rahman',
        reason: 'Stock status has not been updated in over 45 minutes',
        details: 'Walked past Dewan Canselor and they were preparing a new batch.',
        status: 'Open',
        createdAt: new Date(now - 15 * min).toISOString()
      }
    ],
    notifications: [
      {
        id: 'notif-1',
        userId: 'u-buyer-1',
        title: 'Stock Update',
        message: 'Hamizan (S2-05) updated Japanese Mochi & Nasi Lemak to Available.',
        read: false,
        createdAt: new Date(now - 3 * min).toISOString()
      }
    ],
    activities: [
      // Seller 1: Hamizan (S2-05)
      {
        id: 'act-seed-1',
        actorId: 'u-seller-hamizan',
        actorName: 'Hamizan (S2-05)',
        actorRole: 'seller',
        action: 'stock_updated',
        entityType: 'item',
        entityId: 'itm-lst1-mochi',
        entityLabel: 'Matcha Mochi (box of 3)',
        summary: 'Updated stock: Matcha Mochi (box of 3) 8 → 5',
        scope: 'account',
        meta: { listingId: 'lst-1', from: 8, to: 5 },
        createdAt: new Date(now - 3 * min).toISOString()
      },
      {
        id: 'act-seed-2',
        actorId: 'u-seller-hamizan',
        actorName: 'Hamizan (S2-05)',
        actorRole: 'seller',
        action: 'stall_opened',
        entityType: 'listing',
        entityId: 'lst-1',
        entityLabel: 'Japanese Mochi & Nasi Lemak Ayam Berempah',
        summary: 'Opened live stall "Japanese Mochi & Nasi Lemak Ayam Berempah"',
        scope: 'account',
        meta: { mode: 'live' },
        createdAt: new Date(now - 45 * min).toISOString()
      },
      // Seller 2: Farid Kitchenette
      {
        id: 'act-seed-3',
        actorId: 'u-seller-3',
        actorName: 'Farid Kitchenette',
        actorRole: 'seller',
        action: 'stock_updated',
        entityType: 'item',
        entityId: 'itm-lst2-matcha',
        entityLabel: 'Iced Matcha Latte',
        summary: 'Updated stock: Iced Matcha Latte 6 → 2',
        scope: 'account',
        meta: { listingId: 'lst-2', from: 6, to: 2 },
        createdAt: new Date(now - 7 * min).toISOString()
      },
      {
        id: 'act-seed-4',
        actorId: 'u-seller-3',
        actorName: 'Farid Kitchenette',
        actorRole: 'seller',
        action: 'stall_opened',
        entityType: 'listing',
        entityId: 'lst-7',
        entityLabel: 'Gula Apong Teh Ais Kaw Cart',
        summary: 'Opened live stall "Gula Apong Teh Ais Kaw Cart"',
        scope: 'account',
        meta: { mode: 'live' },
        createdAt: new Date(now - 50 * min).toISOString()
      },
      // Seller 3: Mei Ling Craft Club
      {
        id: 'act-seed-5',
        actorId: 'u-seller-2',
        actorName: 'Mei Ling Craft Club',
        actorRole: 'seller',
        action: 'item_added',
        entityType: 'item',
        entityId: 'itm-lst8-strap',
        entityLabel: 'Rattan Phone Strap',
        summary: 'Added item "Rattan Phone Strap" (RM 10.00)',
        scope: 'account',
        meta: { listingId: 'lst-8', price: 10.0 },
        createdAt: new Date(now - 55 * min).toISOString()
      },
      {
        id: 'act-seed-6',
        actorId: 'u-seller-2',
        actorName: 'Mei Ling Craft Club',
        actorRole: 'seller',
        action: 'stall_opened',
        entityType: 'listing',
        entityId: 'lst-8',
        entityLabel: 'Beaded Keychain Booth',
        summary: 'Opened live stall "Beaded Keychain Booth"',
        scope: 'account',
        meta: { mode: 'live' },
        createdAt: new Date(now - 60 * min).toISOString()
      },
      // Buyer: Aisyah Rahman (4 records)
      {
        id: 'act-seed-7',
        actorId: 'u-buyer-1',
        actorName: 'Aisyah Rahman',
        actorRole: 'buyer',
        action: 'reservation_created',
        entityType: 'reservation',
        entityId: 'res-1',
        entityLabel: 'Japanese Mochi & Nasi Lemak Ayam Berempah',
        summary: 'Reserved 2x Matcha Mochi (box of 3) for 1:00 PM – 1:15 PM',
        scope: 'account',
        meta: { listingId: 'lst-1' },
        createdAt: new Date(now - 12 * min).toISOString()
      },
      {
        id: 'act-seed-8',
        actorId: 'u-buyer-1',
        actorName: 'Aisyah Rahman',
        actorRole: 'buyer',
        action: 'listing_reported',
        entityType: 'report',
        entityId: 'rep-1',
        entityLabel: 'FSSA Charity Pop-Up: Takoyaki & Korean Corn Dogs',
        summary: 'Reported "FSSA Charity Pop-Up: Takoyaki & Korean Corn Dogs"',
        scope: 'account',
        meta: { listingId: 'lst-3' },
        createdAt: new Date(now - 15 * min).toISOString()
      },
      {
        id: 'act-seed-9',
        actorId: 'u-buyer-1',
        actorName: 'Aisyah Rahman',
        actorRole: 'buyer',
        action: 'chat_started',
        entityType: 'chat',
        entityId: 'chat-seed-1',
        entityLabel: 'Japanese Mochi & Nasi Lemak Ayam Berempah',
        summary: 'Started chat about "Japanese Mochi & Nasi Lemak Ayam Berempah"',
        scope: 'account',
        meta: { listingId: 'lst-1' },
        createdAt: new Date(now - 22 * min).toISOString()
      },
      {
        id: 'act-seed-10',
        actorId: 'u-buyer-1',
        actorName: 'Aisyah Rahman',
        actorRole: 'buyer',
        action: 'listing_followed',
        entityType: 'listing',
        entityId: 'lst-1',
        entityLabel: 'Japanese Mochi & Nasi Lemak Ayam Berempah',
        summary: 'Followed "Japanese Mochi & Nasi Lemak Ayam Berempah"',
        scope: 'account',
        meta: { listingId: 'lst-1' },
        createdAt: new Date(now - 30 * min).toISOString()
      }
    ],
    auditLog: []
  };
}
