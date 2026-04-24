export type User = {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: string;
  date_joined: string;
};

export type AuthTokens = { access: string; refresh: string; user: User };

export type HeroSlide = { id: string; image: string; title: string; subtitle?: string };
export type GalleryItem = { src: string; caption?: string };

export type HomeContent = {
  hero_carousel: HeroSlide[];
  home_gallery: GalleryItem[];
  updated_at: string;
};

export type RoomListItem = {
  id: number;
  name: string;
  slug: string;
  price_per_night: string;
  max_guests: number;
  size_sqm: number;
  bed_type: string;
  has_ac: boolean;
  has_balcony: boolean;
  garden_facing: boolean;
  washroom_type: string;
  cover_image: string;
  is_featured: boolean;
  is_active: boolean;
};

export type RoomDetail = RoomListItem & {
  description: string;
  amenities: string[];
  gallery: string[];
  created_at: string;
};

export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type Booking = {
  id: number;
  room: number;
  room_name: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: string;
  status: string;
  special_requests: string;
  guest_details: { full_name: string; phone?: string; email?: string }[];
  payment_method: string;
  created_at: string;
};

export type Review = {
  id: number;
  user: number;
  user_name: string;
  room: number;
  rating: number;
  comment: string;
  created_at: string;
};
