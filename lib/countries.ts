export interface CountryConfig {
  code: string;
  name: string;
  label: string;
  flag: string;
  stateLabel: string;
  idLabel: string | null;
  randomUserNat: string | null;
  regions: Record<string, string[]>;
}

export const SUPPORTED_RANDOMUSER_NATS = new Set([
  "AU",
  "BR",
  "CA",
  "CH",
  "DE",
  "DK",
  "ES",
  "FI",
  "FR",
  "GB",
  "IE",
  "IN",
  "MX",
  "NL",
  "NO",
  "NZ",
  "RS",
  "TR",
  "UA",
  "US",
]);

export const COUNTRIES: CountryConfig[] = [
  {
    code: "US",
    name: "United States",
    label: "美国 (US)",
    flag: "🇺🇸",
    stateLabel: "选择州",
    idLabel: "SSN",
    randomUserNat: "US",
    regions: {}, // Loaded from /data/regionData.json
  },
  {
    code: "GB",
    name: "United Kingdom",
    label: "英国 (GB)",
    flag: "🇬🇧",
    stateLabel: "选择地区",
    idLabel: "NINO",
    randomUserNat: "GB",
    regions: {
      England: [
        "London",
        "Manchester",
        "Birmingham",
        "Liverpool",
        "Leeds",
        "Bristol",
        "Oxford",
        "Cambridge",
      ],
      Scotland: ["Edinburgh", "Glasgow", "Aberdeen", "Dundee"],
      Wales: ["Cardiff", "Swansea", "Newport"],
      "Northern Ireland": ["Belfast", "Derry"],
    },
  },
  {
    code: "CA",
    name: "Canada",
    label: "加拿大 (CA)",
    flag: "🇨🇦",
    stateLabel: "选择省",
    idLabel: "SIN",
    randomUserNat: "CA",
    regions: {
      Ontario: ["Toronto", "Ottawa", "Mississauga", "Hamilton", "Waterloo"],
      "British Columbia": ["Vancouver", "Victoria", "Burnaby", "Richmond"],
      Quebec: ["Montreal", "Quebec City", "Laval"],
      Alberta: ["Calgary", "Edmonton"],
      Manitoba: ["Winnipeg"],
      "Nova Scotia": ["Halifax"],
    },
  },
  {
    code: "AU",
    name: "Australia",
    label: "澳大利亚 (AU)",
    flag: "🇦🇺",
    stateLabel: "选择州/领地",
    idLabel: "TFN",
    randomUserNat: "AU",
    regions: {
      "New South Wales": ["Sydney", "Newcastle", "Wollongong"],
      Victoria: ["Melbourne", "Geelong", "Ballarat"],
      Queensland: ["Brisbane", "Gold Coast", "Cairns"],
      "Western Australia": ["Perth", "Fremantle"],
      "South Australia": ["Adelaide"],
      "Australian Capital Territory": ["Canberra"],
      Tasmania: ["Hobart"],
    },
  },
  {
    code: "DE",
    name: "Germany",
    label: "德国 (DE)",
    flag: "🇩🇪",
    stateLabel: "选择联邦州",
    idLabel: "SVNR",
    randomUserNat: "DE",
    regions: {
      Berlin: ["Berlin"],
      Bavaria: ["Munich", "Nuremberg", "Augsburg"],
      Hamburg: ["Hamburg"],
      Hesse: ["Frankfurt", "Wiesbaden", "Kassel"],
      "North Rhine-Westphalia": ["Cologne", "Dusseldorf", "Dortmund", "Essen"],
      "Baden-Wurttemberg": ["Stuttgart", "Heidelberg", "Karlsruhe"],
    },
  },
  {
    code: "FR",
    name: "France",
    label: "法国 (FR)",
    flag: "🇫🇷",
    stateLabel: "选择大区",
    idLabel: "INSEE",
    randomUserNat: "FR",
    regions: {
      "Ile-de-France": ["Paris", "Versailles", "Boulogne-Billancourt"],
      "Auvergne-Rhone-Alpes": ["Lyon", "Grenoble", "Annecy"],
      "Provence-Alpes-Cote d'Azur": ["Marseille", "Nice", "Cannes"],
      Occitanie: ["Toulouse", "Montpellier"],
      "Nouvelle-Aquitaine": ["Bordeaux", "Biarritz"],
      "Hauts-de-France": ["Lille"],
    },
  },
  {
    code: "JP",
    name: "Japan",
    label: "日本 (JP)",
    flag: "🇯🇵",
    stateLabel: "选择都道府县",
    idLabel: null,
    randomUserNat: null,
    regions: {
      Tokyo: ["Shinjuku", "Shibuya", "Minato", "Chiyoda", "Taito"],
      Osaka: ["Osaka", "Sakai", "Suita"],
      Kanagawa: ["Yokohama", "Kawasaki", "Kamakura"],
      Kyoto: ["Kyoto", "Uji"],
      Aichi: ["Nagoya", "Toyota"],
      Hokkaido: ["Sapporo", "Hakodate"],
      Fukuoka: ["Fukuoka", "Kitakyushu"],
    },
  },
  {
    code: "SG",
    name: "Singapore",
    label: "新加坡 (SG)",
    flag: "🇸🇬",
    stateLabel: "选择区域",
    idLabel: null,
    randomUserNat: null,
    regions: {
      "Central Region": ["Singapore", "Orchard", "Marina Bay", "Bishan"],
      "East Region": ["Tampines", "Bedok", "Changi"],
      "West Region": ["Jurong East", "Clementi", "Bukit Batok"],
      "North Region": ["Woodlands", "Yishun"],
    },
  },
  {
    code: "NL",
    name: "Netherlands",
    label: "荷兰 (NL)",
    flag: "🇳🇱",
    stateLabel: "选择省",
    idLabel: "BSN",
    randomUserNat: "NL",
    regions: {
      "North Holland": ["Amsterdam", "Haarlem", "Alkmaar"],
      "South Holland": ["Rotterdam", "The Hague", "Delft", "Leiden"],
      Utrecht: ["Utrecht", "Amersfoort"],
      "North Brabant": ["Eindhoven", "Tilburg"],
    },
  },
  {
    code: "ES",
    name: "Spain",
    label: "西班牙 (ES)",
    flag: "🇪🇸",
    stateLabel: "选择自治区",
    idLabel: "DNI",
    randomUserNat: "ES",
    regions: {
      Madrid: ["Madrid", "Alcala de Henares"],
      Catalonia: ["Barcelona", "Girona", "Tarragona"],
      Andalusia: ["Seville", "Malaga", "Granada"],
      Valencia: ["Valencia", "Alicante"],
    },
  },
  {
    code: "BR",
    name: "Brazil",
    label: "巴西 (BR)",
    flag: "🇧🇷",
    stateLabel: "选择州",
    idLabel: "CPF",
    randomUserNat: "BR",
    regions: {
      "Sao Paulo": ["Sao Paulo", "Campinas", "Santos"],
      "Rio de Janeiro": ["Rio de Janeiro", "Niteroi"],
      "Distrito Federal": ["Brasilia"],
      "Minas Gerais": ["Belo Horizonte"],
      Bahia: ["Salvador"],
    },
  },
];

export function getCountryByCode(code?: string): CountryConfig | undefined {
  if (!code) return undefined;
  const upper = code.toUpperCase();
  return COUNTRIES.find((c) => c.code === upper);
}

export function getCountryByName(name?: string): CountryConfig | undefined {
  if (!name) return undefined;
  const lower = name.trim().toLowerCase();
  return COUNTRIES.find(
    (c) =>
      c.name.toLowerCase() === lower ||
      c.code.toLowerCase() === lower ||
      c.label.toLowerCase().includes(lower)
  );
}

export function getCountryFlag(nameOrCode?: string): string {
  const match =
    getCountryByCode(nameOrCode) || getCountryByName(nameOrCode);
  return match?.flag || "";
}

export interface TaxFreeState {
  code: string;
  state: string;
  labelZh: string;
  labelEn: string;
  city: string;
}

export const TAX_FREE_STATES: TaxFreeState[] = [
  { code: "OR", state: "Oregon", labelZh: "俄勒冈 OR", labelEn: "Oregon (OR)", city: "Portland" },
  { code: "DE", state: "Delaware", labelZh: "特拉华 DE", labelEn: "Delaware (DE)", city: "Wilmington" },
  { code: "MT", state: "Montana", labelZh: "蒙大拿 MT", labelEn: "Montana (MT)", city: "Billings" },
  { code: "NH", state: "New Hampshire", labelZh: "新罕布什尔 NH", labelEn: "New Hampshire (NH)", city: "Manchester" },
  { code: "AK", state: "Alaska", labelZh: "阿拉斯加 AK", labelEn: "Alaska (AK)", city: "Anchorage" },
];
