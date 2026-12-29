import axios from "axios";
import type { User } from "@/app/types";
import { SUPPORTED_RANDOMUSER_NATS } from "@/lib/countries";

interface RandomUserRaw {
  gender?: string;
  name: { first: string; last: string };
  phone: string;
  dob?: { date?: string };
  login?: { username?: string };
  id: { name: string; value: string };
}

export interface UserResponse {
  results: RandomUserRaw[];
}

const JP_FIRST_NAMES = [
  "Haruto",
  "Yuto",
  "Sota",
  "Yuki",
  "Ren",
  "Hina",
  "Yui",
  "Aoi",
  "Sakura",
  "Mei",
  "Kaito",
  "Riku",
  "Mio",
  "Koharu",
  "Akari",
  "Takumi",
];

const JP_LAST_NAMES = [
  "Sato",
  "Suzuki",
  "Takahashi",
  "Tanaka",
  "Watanabe",
  "Ito",
  "Yamamoto",
  "Nakamura",
  "Kobayashi",
  "Kato",
  "Yoshida",
  "Yamada",
  "Sasaki",
  "Yamaguchi",
  "Matsumoto",
];

const SG_FIRST_NAMES = [
  "Wei Ming",
  "Jia Hui",
  "Zhi Hao",
  "Yi Ling",
  "Jun Jie",
  "Xin Yi",
  "Ryan",
  "Chloe",
  "Daniel",
  "Rachel",
  "Aisha",
  "Darren",
  "Cheryl",
  "Hafiz",
  "Kavya",
];

const SG_LAST_NAMES = [
  "Tan",
  "Lim",
  "Lee",
  "Ng",
  "Ong",
  "Wong",
  "Goh",
  "Chua",
  "Chan",
  "Koh",
  "Teo",
  "Ang",
  "Rahman",
  "Nair",
  "Yeo",
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDigits(length: number): string {
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join("");
}

export function generateStrongPassword(length = 16): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%^&*_-+=";
  const all = upper + lower + digits + symbols;

  const getIndex = (max: number) => {
    if (typeof globalThis.crypto?.getRandomValues === "function") {
      const buf = new Uint32Array(1);
      globalThis.crypto.getRandomValues(buf);
      return buf[0] % max;
    }
    return Math.floor(Math.random() * max);
  };

  const chars = [
    upper[getIndex(upper.length)],
    lower[getIndex(lower.length)],
    digits[getIndex(digits.length)],
    symbols[getIndex(symbols.length)],
  ];
  while (chars.length < length) {
    chars.push(all[getIndex(all.length)]);
  }
  for (let i = chars.length - 1; i > 0; i--) {
    const j = getIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

function generateDob(): string {
  const year = 1975 + Math.floor(Math.random() * 28);
  const month = String(1 + Math.floor(Math.random() * 12)).padStart(2, "0");
  const day = String(1 + Math.floor(Math.random() * 28)).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildUsername(first: string, last: string): string {
  const cleanFirst = first.toLowerCase().replace(/[^a-z]/g, "") || "user";
  const cleanLast = last.toLowerCase().replace(/[^a-z]/g, "") || "member";
  return `${cleanFirst}.${cleanLast}${100 + Math.floor(Math.random() * 899)}`;
}

function buildLocalUser(countryCode: string): User {
  const gender = Math.random() > 0.5 ? "male" : "female";
  if (countryCode === "JP") {
    const first = pick(JP_FIRST_NAMES);
    const last = pick(JP_LAST_NAMES);
    const mobile = Math.random() > 0.4;
    const phone = mobile
      ? `0${pick(["70", "80", "90"])}-${randomDigits(4)}-${randomDigits(4)}`
      : `03-${randomDigits(4)}-${randomDigits(4)}`;
    return {
      gender,
      name: { first, last },
      phone,
      dob: generateDob(),
      username: buildUsername(first, last),
      password: generateStrongPassword(),
      id: { name: "", value: "" },
    };
  }

  const first = pick(SG_FIRST_NAMES);
  const last = pick(SG_LAST_NAMES);
  const phone = `+65 ${pick(["8", "9"])}${randomDigits(3)} ${randomDigits(4)}`;
  return {
    gender,
    name: { first, last },
    phone,
    dob: generateDob(),
    username: buildUsername(first, last),
    password: generateStrongPassword(),
    id: { name: "", value: "" },
  };
}

class UserService {
  async fetchUser(country: string): Promise<User> {
    const code = (country || "US").toUpperCase();

    if (code === "JP" || code === "SG") {
      return buildLocalUser(code);
    }

    const isSupported = SUPPORTED_RANDOMUSER_NATS.has(code);
    const nat = isSupported ? code : "US";
    const response = await axios.get<UserResponse>(
      `https://randomuser.me/api/?nat=${nat}&inc=gender,name,phone,id,dob,login`
    );
    const raw = response.data.results[0];
    const dob = raw.dob?.date ? raw.dob.date.split("T")[0] : generateDob();
    const username =
      raw.login?.username || buildUsername(raw.name.first, raw.name.last);

    return {
      gender: raw.gender,
      name: raw.name,
      phone: raw.phone,
      dob,
      username,
      password: generateStrongPassword(),
      id: isSupported ? raw.id : { name: "", value: "" },
    };
  }
}

export const userService = new UserService();
