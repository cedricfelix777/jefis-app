
export type City = {
  name: string;
  query: string;
};

export type Country = {
  name: string;
  code: string;
  cities: City[];
};

/**
 * Jefis Global Location Registry.
 */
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
  { name: "Afghanistan", code: "AF", cities: [{ name: "Kabul", query: "kabul" }] },
  { name: "Albania", code: "AL", cities: [{ name: "Tirana", query: "tirana" }] },
  { name: "Algeria", code: "DZ", cities: [{ name: "Algiers", query: "algiers" }] },
  { name: "Andorra", code: "AD", cities: [{ name: "Andorra la Vella", query: "andorra" }] },
  { name: "Angola", code: "AO", cities: [{ name: "Luanda", query: "luanda" }] },
  { name: "Argentina", code: "AR", cities: [{ name: "Buenos Aires", query: "buenos-aires" }] },
  { name: "Armenia", code: "AM", cities: [{ name: "Yerevan", query: "yerevan" }] },
  { name: "Australia", code: "AU", cities: [{ name: "Sydney", query: "sydney" }] },
  { name: "Austria", code: "AT", cities: [{ name: "Vienna", query: "vienna" }] },
  { name: "Bahamas", code: "BS", cities: [{ name: "Nassau", query: "nassau" }] },
  { name: "Bahrain", code: "BH", cities: [{ name: "Manama", query: "manama" }] },
  { name: "Bangladesh", code: "BD", cities: [{ name: "Dhaka", query: "dhaka" }] },
  { name: "Belgium", code: "BE", cities: [{ name: "Brussels", query: "brussels" }] },
  { name: "Benin", code: "BJ", cities: [{ name: "Porto-Novo", query: "porto-novo" }] },
  { name: "Bolivia", code: "BO", cities: [{ name: "La Paz", query: "la-paz" }] },
  { name: "Botswana", code: "BW", cities: [{ name: "Gaborone", query: "gaborone" }] },
  { name: "Brazil", code: "BR", cities: [{ name: "São Paulo", query: "sao-paulo" }] },
  { name: "Bulgaria", code: "BG", cities: [{ name: "Sofia", query: "sofia" }] },
  {
    name: "Burundi",
    code: "BI",
    cities: [
      { name: "Bujumbura", query: "bujumbura" },
      { name: "Gitega", query: "gitega" }
    ]
  },
  { name: "Cameroon", code: "CM", cities: [{ name: "Douala", query: "douala" }] },
  { name: "Canada", code: "CA", cities: [{ name: "Toronto", query: "toronto" }] },
  { name: "Chad", code: "TD", cities: [{ name: "N'Djamena", query: "ndjamena" }] },
  { name: "Chile", code: "CL", cities: [{ name: "Santiago", query: "santiago" }] },
  { name: "China", code: "CN", cities: [{ name: "Beijing", query: "beijing" }, { name: "Shanghai", query: "shanghai" }, { name: "Guangzhou", query: "guangzhou" }] },
  { name: "Colombia", code: "CO", cities: [{ name: "Bogotá", query: "bogota" }] },
  { name: "Congo", code: "CG", cities: [{ name: "Brazzaville", query: "brazzaville" }] },
  { name: "Costa Rica", code: "CR", cities: [{ name: "San José", query: "san-jose" }] },
  { name: "Croatia", code: "HR", cities: [{ name: "Zagreb", query: "zagreb" }] },
  { name: "Cuba", code: "CU", cities: [{ name: "Havana", query: "havana" }] },
  { name: "Cyprus", code: "CY", cities: [{ name: "Nicosia", query: "nicosia" }] },
  { name: "Denmark", code: "DK", cities: [{ name: "Copenhagen", query: "copenhagen" }] },
  { name: "Egypt", code: "EG", cities: [{ name: "Cairo", query: "cairo" }] },
  { name: "Ethiopia", code: "ET", cities: [{ name: "Addis Ababa", query: "addis-ababa" }] },
  { name: "Finland", code: "FI", cities: [{ name: "Helsinki", query: "helsinki" }] },
  { name: "France", code: "FR", cities: [{ name: "Paris", query: "paris" }] },
  { name: "Gambia", code: "GM", cities: [{ name: "Banjul", query: "banjul" }] },
  { name: "Germany", code: "DE", cities: [{ name: "Berlin", query: "berlin" }] },
  { name: "Ghana", code: "GH", cities: [{ name: "Accra", query: "accra" }] },
  { name: "Greece", code: "GR", cities: [{ name: "Athens", query: "athens" }] },
  { name: "Hungary", code: "HU", cities: [{ name: "Budapest", query: "budapest" }] },
  { name: "Iceland", code: "IS", cities: [{ name: "Reykjavík", query: "reykjavik" }] },
  { name: "India", code: "IN", cities: [{ name: "New Delhi", query: "new-delhi" }, { name: "Mumbai", query: "mumbai" }] },
  { name: "Indonesia", code: "ID", cities: [{ name: "Jakarta", query: "jakarta" }] },
  { name: "Iran", code: "IR", cities: [{ name: "Tehran", query: "tehran" }] },
  { name: "Iraq", code: "IQ", cities: [{ name: "Baghdad", query: "baghdad" }] },
  { name: "Ireland", code: "IE", cities: [{ name: "Dublin", query: "dublin" }] },
  { name: "Israel", code: "IL", cities: [{ name: "Jerusalem", query: "jerusalem" }] },
  { name: "Italy", code: "IT", cities: [{ name: "Rome", query: "rome" }] },
  { name: "Jamaica", code: "JM", cities: [{ name: "Kingston", query: "kingston" }] },
  { name: "Japan", code: "JP", cities: [{ name: "Tokyo", query: "tokyo" }] },
  { name: "Jordan", code: "JO", cities: [{ name: "Amman", query: "amman" }] },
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
  { name: "Kuwait", code: "KW", cities: [{ name: "Kuwait City", query: "kuwait-city" }] },
  { name: "Lebanon", code: "LB", cities: [{ name: "Beirut", query: "beirut" }] },
  { name: "Libya", code: "LY", cities: [{ name: "Tripoli", query: "tripoli" }] },
  { name: "Luxembourg", code: "LU", cities: [{ name: "Luxembourg", query: "luxembourg" }] },
  { name: "Madagascar", code: "MG", cities: [{ name: "Antananarivo", query: "antananarivo" }] },
  { name: "Malawi", code: "MW", cities: [{ name: "Lilongwe", query: "lilongwe" }] },
  { name: "Malaysia", code: "MY", cities: [{ name: "Kuala Lumpur", query: "kuala-lumpur" }] },
  { name: "Mali", code: "ML", cities: [{ name: "Bamako", query: "bamako" }] },
  { name: "Malta", code: "MT", cities: [{ name: "Valletta", query: "valletta" }] },
  { name: "Mauritius", code: "MU", cities: [{ name: "Port Louis", query: "port-louis" }] },
  { name: "Mexico", code: "MX", cities: [{ name: "Mexico City", query: "mexico-city" }] },
  { name: "Monaco", code: "MC", cities: [{ name: "Monaco", query: "monaco" }] },
  { name: "Morocco", code: "MA", cities: [{ name: "Casablanca", query: "casablanca" }] },
  { name: "Mozambique", code: "MZ", cities: [{ name: "Maputo", query: "maputo" }] },
  { name: "Namibia", code: "NA", cities: [{ name: "Windhoek", query: "windhoek" }] },
  { name: "Netherlands", code: "NL", cities: [{ name: "Amsterdam", query: "amsterdam" }] },
  { name: "New Zealand", code: "NZ", cities: [{ name: "Auckland", query: "auckland" }] },
  { name: "Nigeria", code: "NG", cities: [{ name: "Lagos", query: "lagos" }, { name: "Abuja", query: "abuja" }] },
  { name: "Norway", code: "NO", cities: [{ name: "Oslo", query: "oslo" }] },
  { name: "Oman", code: "OM", cities: [{ name: "Muscat", query: "muscat" }] },
  { name: "Pakistan", code: "PK", cities: [{ name: "Karachi", query: "karachi" }] },
  { name: "Palestine", code: "PS", cities: [{ name: "Ramallah", query: "ramallah" }] },
  { name: "Panama", code: "PA", cities: [{ name: "Panama City", query: "panama-city" }] },
  { name: "Paraguay", code: "PY", cities: [{ name: "Asunción", query: "asuncion" }] },
  { name: "Peru", code: "PE", cities: [{ name: "Lima", query: "lima" }] },
  { name: "Philippines", code: "PH", cities: [{ name: "Manila", query: "manila" }] },
  { name: "Poland", code: "PL", cities: [{ name: "Warsaw", query: "warsaw" }] },
  { name: "Portugal", code: "PT", cities: [{ name: "Lisbon", query: "lisbon" }] },
  { name: "Qatar", code: "QA", cities: [{ name: "Doha", query: "doha" }] },
  { name: "Romania", code: "RO", cities: [{ name: "Bucharest", query: "bucharest" }] },
  { name: "Russia", code: "RU", cities: [{ name: "Moscow", query: "moscow" }] },
  {
    name: "Rwanda",
    code: "RW",
    cities: [
      { name: "Kigali", query: "kigali" },
      { name: "Huye", query: "huye" },
      { name: "Musanze", query: "musanze" }
    ]
  },
  { name: "Saudi Arabia", code: "SA", cities: [{ name: "Riyadh", query: "riyadh" }, { name: "Jeddah", query: "jeddah" }] },
  { name: "Senegal", code: "SN", cities: [{ name: "Dakar", query: "dakar" }] },
  { name: "Seychelles", code: "SC", cities: [{ name: "Victoria", query: "victoria" }] },
  { name: "Sierra Leone", code: "SL", cities: [{ name: "Freetown", query: "freetown" }] },
  { name: "Singapore", code: "SG", cities: [{ name: "Singapore", query: "singapore" }] },
  { name: "Somalia", code: "SO", cities: [{ name: "Mogadishu", query: "mogadishu" }] },
  { name: "South Africa", code: "ZA", cities: [{ name: "Johannesburg", query: "johannesburg" }, { name: "Cape Town", query: "cape-town" }] },
  { name: "South Korea", code: "KR", cities: [{ name: "Seoul", query: "seoul" }] },
  { name: "South Sudan", code: "SS", cities: [{ name: "Juba", query: "juba" }] },
  { name: "Spain", code: "ES", cities: [{ name: "Madrid", query: "madrid" }] },
  { name: "Sri Lanka", code: "LK", cities: [{ name: "Colombo", query: "colombo" }] },
  { name: "Sudan", code: "SD", cities: [{ name: "Khartoum", query: "khartoum" }] },
  { name: "Sweden", code: "SE", cities: [{ name: "Stockholm", query: "stockholm" }] },
  { name: "Switzerland", code: "CH", cities: [{ name: "Zurich", query: "zurich" }] },
  { name: "Syria", code: "SY", cities: [{ name: "Damascus", query: "damascus" }] },
  { name: "Thailand", code: "TH", cities: [{ name: "Bangkok", query: "bangkok" }] },
  { name: "Tunisia", code: "TN", cities: [{ name: "Tunis", query: "tunis" }] },
  { name: "Turkey", code: "TR", cities: [{ name: "Istanbul", query: "istanbul" }] },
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
  { name: "Ukraine", code: "UA", cities: [{ name: "Kyiv", query: "kyiv" }] },
  { name: "United Arab Emirates", code: "AE", cities: [{ name: "Dubai", query: "dubai" }, { name: "Abu Dhabi", query: "abu-dhabi" }] },
  { name: "United Kingdom", code: "GB", cities: [{ name: "London", query: "london" }, { name: "Manchester", query: "manchester" }] },
  { name: "United States", code: "US", cities: [{ name: "New York", query: "new-york" }, { name: "Los Angeles", query: "los-angeles" }, { name: "Chicago", query: "chicago" }] },
  { name: "Uruguay", code: "UY", cities: [{ name: "Montevideo", query: "montevideo" }] },
  { name: "Vatican City", code: "VA", cities: [{ name: "Vatican City", query: "vatican" }] },
  { name: "Venezuela", code: "VE", cities: [{ name: "Caracas", query: "caracas" }] },
  { name: "Vietnam", code: "VN", cities: [{ name: "Ho Chi Minh City", query: "ho-chi-minh" }] },
  { name: "Yemen", code: "YE", cities: [{ name: "Sanaa", query: "sanaa" }] },
  { name: "Zambia", code: "ZM", cities: [{ name: "Lusaka", query: "lusaka" }] },
  { name: "Zimbabwe", code: "ZW", cities: [{ name: "Harare", query: "harare" }] },
];

export const CURRENCIES = [
  { code: 'TZS', symbol: 'TSh', label: 'Tanzanian Shilling', flag: '🇹🇿' },
  { code: 'USD', symbol: '$', label: 'US Dollar', flag: '🇺🇸' },
  { code: 'EUR', symbol: '€', label: 'Euro', flag: '🇪🇺' },
  { code: 'GBP', symbol: '£', label: 'British Pound', flag: '🇬🇧' },
  { code: 'KES', symbol: 'KSh', label: 'Kenyan Shilling', flag: '🇰🇪' },
  { code: 'UGX', symbol: 'USh', label: 'Ugandan Shilling', flag: '🇺🇬' },
  { code: 'ZAR', symbol: 'R', label: 'South African Rand', flag: '🇿🇦' },
  { code: 'NGN', symbol: '₦', label: 'Nigerian Naira', flag: '🇳🇬' },
  { code: 'GHS', symbol: 'GH₵', label: 'Ghanaian Cedi', flag: '🇬🇭' },
  { code: 'EGP', symbol: 'E£', label: 'Egyptian Pound', flag: '🇪🇬' },
  { code: 'CNY', symbol: '¥', label: 'Chinese Yuan', flag: '🇨🇳' },
  { code: 'JPY', symbol: '¥', label: 'Japanese Yen', flag: '🇯🇵' },
  { code: 'INR', symbol: '₹', label: 'Indian Rupee', flag: '🇮🇳' },
  { code: 'CAD', symbol: 'C$', label: 'Canadian Dollar', flag: '🇨🇦' },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollar', flag: '🇦🇺' },
  { code: 'AED', symbol: 'د.إ', label: 'UAE Dirham', flag: '🇦🇪' },
  { code: 'SAR', symbol: '﷼', label: 'Saudi Riyal', flag: '🇸🇦' },
  { code: 'TRY', symbol: '₺', label: 'Turkish Lira', flag: '🇹🇷' },
  { code: 'CHF', symbol: 'Fr', label: 'Swiss Franc', flag: '🇨🇭' },
  { code: 'RWF', symbol: 'FRw', label: 'Rwandan Franc', flag: '🇷🇼' },
  { code: 'BIF', symbol: 'FBu', label: 'Burundian Franc', flag: '🇧🇮' },
  { code: 'ETB', symbol: 'Br', label: 'Ethiopian Birr', flag: '🇪🇹' },
];

/**
 * Exchange rates relative to TZS.
 * Values indicate how many TZS equal 1 unit of the currency.
 * e.g., 1 USD = 2650 TZS.
 */
export const RATES_IN_TZS: Record<string, number> = {
  TZS: 1,
  USD: 2650,
  EUR: 2880,
  GBP: 3350,
  KES: 20.5,
  UGX: 0.72,
  ZAR: 145.2,
  NGN: 1.6,
  GHS: 175.5,
  EGP: 55.4,
  CNY: 365.4,
  JPY: 17.5,
  INR: 31.8,
  CAD: 1940.0,
  AUD: 1750.0,
  AED: 721.5,
  SAR: 706.4,
  TRY: 81.2,
  CHF: 3080.0,
  RWF: 2.05,
  BIF: 0.92,
  ETB: 22.5,
};

// Legacy support for older components
export const EXCHANGE_RATES: Record<string, number> = Object.keys(RATES_IN_TZS).reduce((acc, key) => {
    acc[key] = 1 / RATES_IN_TZS[key];
    return acc;
}, {} as Record<string, number>);
