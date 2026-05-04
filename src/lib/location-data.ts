
export type Region = {
  name: string;
  query: string;
};

export type Country = {
  name: string;
  code: string;
  regions: Region[];
};

export const countries: Country[] = [
  {
    name: "Global",
    code: "global",
    regions: []
  },
  {
    name: "Tanzania",
    code: "TZ",
    regions: [
      { name: "Dar es Salaam", query: "dar-es-salaam" },
      { name: "Arusha", query: "arusha" },
      { name: "Mwanza", query: "mwanza" },
      { name: "Zanzibar", query: "zanzibar" },
      { name: "Dodoma", query: "dodoma" },
      { name: "Mbeya", query: "mbeya" }
    ]
  },
  {
    name: "Kenya",
    code: "KE",
    regions: [
      { name: "Nairobi", query: "nairobi" },
      { name: "Mombasa", query: "mombasa" },
      { name: "Kisumu", query: "kisumu" },
      { name: "Nakuru", query: "nakuru" }
    ]
  },
  {
    name: "United States",
    code: "US",
    regions: [
      { name: "California", query: "california" },
      { name: "New York", query: "new-york" },
      { name: "Texas", query: "texas" },
      { name: "Florida", query: "florida" }
    ]
  },
  {
    name: "United Kingdom",
    code: "GB",
    regions: [
      { name: "London", query: "london" },
      { name: "Manchester", query: "manchester" },
      { name: "Birmingham", query: "birmingham" },
      { name: "Scotland", query: "scotland" }
    ]
  },
  {
    name: "United Arab Emirates",
    code: "AE",
    regions: [
      { name: "Dubai", query: "dubai" },
      { name: "Abu Dhabi", query: "abu-dhabi" },
      { name: "Sharjah", query: "sharjah" }
    ]
  }
];
