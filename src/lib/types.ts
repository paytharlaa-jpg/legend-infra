export type Project = {
  id: string;
  title: string;
  slug: string;
  category: string;
  location: string;
  year: string;
  area: string;
  summary: string;
  cover_url: string;
  images: string[];
  featured: boolean;
  sort: number;
};

export type Service = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  body: string;
  cover_url: string;
  features: string[];
  sort: number;
};

export type Review = {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  sort: number;
};

export type Faq = {
  id: string;
  question: string;
  answer: string;
  sort: number;
};

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_url: string;
  published_at: string;
  published: boolean;
};

export type Enquiry = {
  id: string;
  name: string;
  phone: string;
  email: string;
  service: string;
  message: string;
  created_at: string;
};
