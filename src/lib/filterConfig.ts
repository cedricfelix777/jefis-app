
export type City = {
  name: string;
  query: string;
};

export type Country = {
  name: string;
  code: string;
  cities: City[];
};

export const countries: Country[] = [
  {
    name: "Tanzania",
    code: "TZ",
    cities: [
      { name: "Dar es Salaam", query: "dar-es-salaam" },
      { name: "Mwanza", query: "mwanza" },
      { name: "Arusha", query: "arusha" },
      { name: "Dodoma", query: "dodoma" },
      { name: "Zanzibar", query: "zanzibar" },
      { name: "Mbeya", query: "mbeya" },
      { name: "Iringa", query: "iringa" },
      { name: "Moshi", query: "moshi" },
      { name: "Morogoro", query: "morogoro" }
    ]
  },
  {
    name: "Kenya",
    code: "KE",
    cities: [
      { name: "Nairobi", query: "nairobi" },
      { name: "Mombasa", query: "mombasa" },
      { name: "Kisumu", query: "kisumu" },
      { name: "Nakuru", query: "nakuru" },
      { name: "Eldoret", query: "eldoret" }
    ]
  },
  {
    name: "Uganda",
    code: "UG",
    cities: [
      { name: "Kampala", query: "kampala" },
      { name: "Jinja", query: "jinja" },
      { name: "Kigali", query: "kigali-ug" },
      { name: "Mbarara", query: "mbarara" }
    ]
  },
  {
    name: "Rwanda",
    code: "RW",
    cities: [
      { name: "Kigali", query: "kigali" },
      { name: "Huye", query: "huye" },
      { name: "Musanze", query: "musanze" }
    ]
  },
  {
    name: "Burundi",
    code: "BI",
    cities: [
      { name: "Bujumbura", query: "bujumbura" },
      { name: "Gitega", query: "gitega" }
    ]
  }
];

export const CURRENCIES = [
  { code: 'TZS', symbol: 'TSh', label: 'Tanzanian Shilling' },
  { code: 'KES', symbol: 'KSh', label: 'Kenyan Shilling' },
  { code: 'UGX', symbol: 'USh', label: 'Ugandan Shilling' },
  { code: 'RWF', symbol: 'RWF', label: 'Rwandan Franc' },
  { code: 'BIF', symbol: 'BIF', label: 'Burundi Franc' },
  { code: 'USD', symbol: '$', label: 'US Dollar' },
];

export const EXCHANGE_RATES: Record<string, number> = {
  TZS: 1,
  KES: 0.048,
  UGX: 1.45,
  RWF: 0.49,
  BIF: 1.10,
  USD: 0.00037,
};
