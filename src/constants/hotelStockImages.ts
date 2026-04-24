/**
 * High-quality Unsplash placeholders: rooms, garden/outdoor, pool, lobby, dining, etc.
 * Used when API has no images yet. Full URLs work with `mediaUrl()` as-is.
 */
export const HOTEL_STOCK_IMAGES = {
  /** Deluxe / suite bedrooms */
  roomWarm: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=1600&auto=format&fit=crop',
  roomMinimal: 'https://images.unsplash.com/photo-1618775747156-a935352daa29?q=80&w=1600&auto=format&fit=crop',
  roomBalcony: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=1600&auto=format&fit=crop',
  roomSuite: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=1600&auto=format&fit=crop',
  /** Gardens, courtyards, outdoor hotel */
  gardenResort: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?q=80&w=1600&auto=format&fit=crop',
  gardenPlants: 'https://images.unsplash.com/photo-1585320806297-f979e5489065?q=80&w=1600&auto=format&fit=crop',
  courtyard: 'https://images.unsplash.com/photo-1464226184883-f941fec7b4d1?q=80&w=1600&auto=format&fit=crop',
  lawnOutdoor: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=1600&auto=format&fit=crop',
  /** Pool & spa */
  poolDeck: 'https://images.unsplash.com/photo-1576013551627-0fc20baa857c?q=80&w=1600&auto=format&fit=crop',
  poolResort: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1600&auto=format&fit=crop',
  spaBath: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1600&auto=format&fit=crop',
  /** Lobby, dining, exterior */
  lobby: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1600&auto=format&fit=crop',
  reception: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?q=80&w=1600&auto=format&fit=crop',
  restaurant: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1600&auto=format&fit=crop',
  exteriorNight: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?q=80&w=1600&auto=format&fit=crop',
} as const;

/** Long list for expanding strip / fallbacks (rooms + garden + pool + public areas). */
export const HOTEL_STOCK_IMAGE_LIST: string[] = [
  HOTEL_STOCK_IMAGES.roomWarm,
  HOTEL_STOCK_IMAGES.gardenResort,
  HOTEL_STOCK_IMAGES.lobby,
  HOTEL_STOCK_IMAGES.poolResort,
  HOTEL_STOCK_IMAGES.roomMinimal,
  HOTEL_STOCK_IMAGES.gardenPlants,
  HOTEL_STOCK_IMAGES.restaurant,
  HOTEL_STOCK_IMAGES.roomBalcony,
  HOTEL_STOCK_IMAGES.poolDeck,
  HOTEL_STOCK_IMAGES.courtyard,
  HOTEL_STOCK_IMAGES.roomSuite,
  HOTEL_STOCK_IMAGES.spaBath,
  HOTEL_STOCK_IMAGES.lawnOutdoor,
  HOTEL_STOCK_IMAGES.reception,
  HOTEL_STOCK_IMAGES.exteriorNight,
];
