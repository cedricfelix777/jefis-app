
export type Region = {
  name: string;
  query: string;
};

export type Country = {
  name: string;
  code: string;
  regions: Region[];
};

/**
 * Global Socialize Registry.
 * Organized alphabetically with Tanzania as the default market.
 */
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
  { name: "Afghanistan", code: "AF", regions: [{ name: "Kabul", query: "kabul" }] },
  { name: "Albania", code: "AL", regions: [{ name: "Tirana", query: "tirana" }] },
  { name: "Algeria", code: "DZ", regions: [{ name: "Algiers", query: "algiers" }] },
  { name: "Andorra", code: "AD", regions: [{ name: "Andorra la Vella", query: "andorra" }] },
  { name: "Angola", code: "AO", regions: [{ name: "Luanda", query: "luanda" }] },
  { name: "Argentina", code: "AR", regions: [{ name: "Buenos Aires", query: "buenos-aires" }] },
  { name: "Armenia", code: "AM", regions: [{ name: "Yerevan", query: "yerevan" }] },
  { name: "Australia", code: "AU", regions: [{ name: "Sydney", query: "sydney" }] },
  { name: "Austria", code: "AT", regions: [{ name: "Vienna", query: "vienna" }] },
  { name: "Bahamas", code: "BS", regions: [{ name: "Nassau", query: "nassau" }] },
  { name: "Bahrain", code: "BH", regions: [{ name: "Manama", query: "manama" }] },
  { name: "Bangladesh", code: "BD", regions: [{ name: "Dhaka", query: "dhaka" }] },
  { name: "Belgium", code: "BE", regions: [{ name: "Brussels", query: "brussels" }] },
  { name: "Benin", code: "BJ", regions: [{ name: "Porto-Novo", query: "porto-novo" }] },
  { name: "Bolivia", code: "BO", regions: [{ name: "La Paz", query: "la-paz" }] },
  { name: "Botswana", code: "BW", regions: [{ name: "Gaborone", query: "gaborone" }] },
  { name: "Brazil", code: "BR", regions: [{ name: "São Paulo", query: "sao-paulo" }] },
  { name: "Bulgaria", code: "BG", regions: [{ name: "Sofia", query: "sofia" }] },
  {
    name: "Burundi",
    code: "BI",
    regions: [
      { name: "Bujumbura", query: "bujumbura" },
      { name: "Gitega", query: "gitega" }
    ]
  },
  { name: "Cameroon", code: "CM", regions: [{ name: "Douala", query: "douala" }] },
  { name: "Canada", code: "CA", regions: [{ name: "Toronto", query: "toronto" }] },
  { name: "Chad", code: "TD", regions: [{ name: "N'Djamena", query: "ndjamena" }] },
  { name: "Chile", code: "CL", regions: [{ name: "Santiago", query: "santiago" }] },
  { name: "China", code: "CN", regions: [{ name: "Beijing", query: "beijing" }, { name: "Shanghai", query: "shanghai" }] },
  { name: "Colombia", code: "CO", regions: [{ name: "Bogotá", query: "bogota" }] },
  { name: "Congo", code: "CG", regions: [{ name: "Brazzaville", query: "brazzaville" }] },
  { name: "Costa Rica", code: "CR", regions: [{ name: "San José", query: "san-jose" }] },
  { name: "Croatia", code: "HR", regions: [{ name: "Zagreb", query: "zagreb" }] },
  { name: "Cuba", code: "CU", regions: [{ name: "Havana", query: "havana" }] },
  { name: "Cyprus", code: "CY", regions: [{ name: "Nicosia", query: "nicosia" }] },
  { name: "Denmark", code: "DK", regions: [{ name: "Copenhagen", query: "copenhagen" }] },
  { name: "Egypt", code: "EG", regions: [{ name: "Cairo", query: "cairo" }] },
  { name: "Ethiopia", code: "ET", regions: [{ name: "Addis Ababa", query: "addis-ababa" }] },
  { name: "Finland", code: "FI", regions: [{ name: "Helsinki", query: "helsinki" }] },
  { name: "France", code: "FR", regions: [{ name: "Paris", query: "paris" }] },
  { name: "Germany", code: "DE", regions: [{ name: "Berlin", query: "berlin" }] },
  { name: "Ghana", code: "GH", regions: [{ name: "Accra", query: "accra" }] },
  { name: "Greece", code: "GR", regions: [{ name: "Athens", query: "athens" }] },
  { name: "Hungary", code: "HU", regions: [{ name: "Budapest", query: "budapest" }] },
  { name: "Iceland", code: "IS", regions: [{ name: "Reykjavík", query: "reykjavik" }] },
  { name: "India", code: "IN", regions: [{ name: "New Delhi", query: "new-delhi" }] },
  { name: "Indonesia", code: "ID", regions: [{ name: "Jakarta", query: "jakarta" }] },
  { name: "Iran", code: "IR", regions: [{ name: "Tehran", query: "tehran" }] },
  { name: "Iraq", code: "IQ", regions: [{ name: "Baghdad", query: "baghdad" }] },
  { name: "Ireland", code: "IE", regions: [{ name: "Dublin", query: "dublin" }] },
  { name: "Israel", code: "IL", regions: [{ name: "Jerusalem", query: "jerusalem" }] },
  { name: "Italy", code: "IT", regions: [{ name: "Rome", query: "rome" }] },
  { name: "Jamaica", code: "JM", regions: [{ name: "Kingston", query: "kingston" }] },
  { name: "Japan", code: "JP", regions: [{ name: "Tokyo", query: "tokyo" }] },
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
  { name: "Kuwait", code: "KW", regions: [{ name: "Kuwait City", query: "kuwait-city" }] },
  { name: "Lebanon", code: "LB", regions: [{ name: "Beirut", query: "beirut" }] },
  { name: "Libya", code: "LY", regions: [{ name: "Tripoli", query: "tripoli" }] },
  { name: "Madagascar", code: "MG", regions: [{ name: "Antananarivo", query: "antananarivo" }] },
  { name: "Malawi", code: "MW", regions: [{ name: "Lilongwe", query: "lilongwe" }] },
  { name: "Malaysia", code: "MY", regions: [{ name: "Kuala Lumpur", query: "kuala-lumpur" }] },
  { name: "Mali", code: "ML", regions: [{ name: "Bamako", query: "bamako" }] },
  { name: "Mauritius", code: "MU", regions: [{ name: "Port Louis", query: "port-louis" }] },
  { name: "Mexico", code: "MX", regions: [{ name: "Mexico City", query: "mexico-city" }] },
  { name: "Morocco", code: "MA", regions: [{ name: "Casablanca", query: "casablanca" }] },
  { name: "Mozambique", code: "MZ", regions: [{ name: "Maputo", query: "maputo" }] },
  { name: "Namibia", code: "NA", regions: [{ name: "Windhoek", query: "windhoek" }] },
  { name: "Netherlands", code: "NL", regions: [{ name: "Amsterdam", query: "amsterdam" }] },
  { name: "New Zealand", code: "NZ", regions: [{ name: "Auckland", query: "auckland" }] },
  { name: "Nigeria", code: "NG", regions: [{ name: "Lagos", query: "lagos" }, { name: "Abuja", query: "abuja" }] },
  { name: "Norway", code: "NO", regions: [{ name: "Oslo", query: "oslo" }] },
  { name: "Pakistan", code: "PK", regions: [{ name: "Karachi", query: "karachi" }] },
  { name: "Peru", code: "PE", regions: [{ name: "Lima", query: "lima" }] },
  { name: "Philippines", code: "PH", regions: [{ name: "Manila", query: "manila" }] },
  { name: "Poland", code: "PL", regions: [{ name: "Warsaw", query: "warsaw" }] },
  { name: "Portugal", code: "PT", regions: [{ name: "Lisbon", query: "lisbon" }] },
  { name: "Qatar", code: "QA", regions: [{ name: "Doha", query: "doha" }] },
  {
    name: "Rwanda",
    code: "RW",
    regions: [
      { name: "Kigali", query: "kigali" },
      { name: "Huye", query: "huye" }
    ]
  },
  { name: "Saudi Arabia", code: "SA", regions: [{ name: "Riyadh", query: "riyadh" }] },
  { name: "Senegal", code: "SN", regions: [{ name: "Dakar", query: "dakar" }] },
  { name: "Singapore", code: "SG", regions: [{ name: "Singapore", query: "singapore" }] },
  { name: "Somalia", code: "SO", regions: [{ name: "Mogadishu", query: "mogadishu" }] },
  { name: "South Africa", code: "ZA", regions: [{ name: "Johannesburg", query: "johannesburg" }, { name: "Cape Town", query: "cape-town" }] },
  { name: "South Korea", code: "KR", regions: [{ name: "Seoul", query: "seoul" }] },
  { name: "Spain", code: "ES", regions: [{ name: "Madrid", query: "madrid" }] },
  { name: "Sudan", code: "SD", regions: [{ name: "Khartoum", query: "khartoum" }] },
  { name: "Sweden", code: "SE", regions: [{ name: "Stockholm", query: "stockholm" }] },
  { name: "Switzerland", code: "CH", regions: [{ name: "Zurich", query: "zurich" }] },
  { name: "Thailand", code: "TH", regions: [{ name: "Bangkok", query: "bangkok" }] },
  { name: "Turkey", code: "TR", regions: [{ name: "Istanbul", query: "istanbul" }] },
  {
    name: "Uganda",
    code: "UG",
    regions: [
      { name: "Kampala", query: "kampala" },
      { name: "Jinja", query: "jinja" }
    ]
  },
  { name: "Ukraine", code: "UA", regions: [{ name: "Kyiv", query: "kyiv" }] },
  { name: "United Arab Emirates", code: "AE", regions: [{ name: "Dubai", query: "dubai" }] },
  { name: "United Kingdom", code: "GB", regions: [{ name: "London", query: "london" }] },
  { name: "United States", code: "US", regions: [{ name: "New York", query: "new-york" }, { name: "California", query: "california" }] },
  { name: "Vietnam", code: "VN", regions: [{ name: "Ho Chi Minh City", query: "ho-chi-minh" }] },
  { name: "Zambia", code: "ZM", regions: [{ name: "Lusaka", query: "lusaka" }] },
  { name: "Zimbabwe", code: "ZW", regions: [{ name: "Harare", query: "harare" }] },
];
