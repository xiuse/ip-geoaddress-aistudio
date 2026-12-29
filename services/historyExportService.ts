import * as XLSX from "xlsx";
import type { Address, HistoryRecord, User } from "@/app/types";
import { MESSAGES, type Locale } from "@/lib/i18n";

function toFlatRow(record: HistoryRecord) {
  return {
    LastName: record.user.name.last || "",
    FirstName: record.user.name.first || "",
    Gender: record.user.gender || "",
    Birthday: record.user.dob || "",
    Username: record.user.username || "",
    Password: record.user.password || "",
    Phone: record.user.phone || "",
    IDType: record.user.id?.name || "",
    IDNumber: record.user.id?.value || "",
    Street: record.address.road || "",
    City: record.address.city || "",
    State: record.address.state || "",
    Postcode: record.address.postcode || "",
    Country: record.address.country || "",
    IP: record.ip || "",
    Note: record.note || "",
    Starred: record.isStarred ? "Yes" : "No",
    CreatedAt: new Date(record.timestamp).toISOString(),
  };
}

export function exportHistory(history: HistoryRecord[]): Blob {
  return new Blob([JSON.stringify(history, null, 2)], {
    type: "application/json",
  });
}

export function exportHistoryCSV(history: HistoryRecord[]): Blob {
  const rows = history.map(toFlatRow);
  const headers = Object.keys(
    rows[0] || {
      LastName: "",
      FirstName: "",
      Gender: "",
      Birthday: "",
      Username: "",
      Password: "",
      Phone: "",
      IDType: "",
      IDNumber: "",
      Street: "",
      City: "",
      State: "",
      Postcode: "",
      Country: "",
      IP: "",
      Note: "",
      Starred: "",
      CreatedAt: "",
    }
  );
  const escape = (val: string) => `"${String(val).replaceAll('"', '""')}"`;
  const lines = [
    headers.map(escape).join(","),
    ...rows.map((r) =>
      headers.map((h) => escape(r[h as keyof typeof r] ?? "")).join(",")
    ),
  ];
  return new Blob(["\uFEFF" + lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
}

export function exportHistoryExcel(history: HistoryRecord[]): Blob {
  const rows = history.map(toFlatRow);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Addresses");
  const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
  return new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

export function getExportFileName(ext: "json" | "csv" | "xlsx" = "json"): string {
  const date = new Date().toISOString().split("T")[0];
  return `address-history-${date}.${ext}`;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatProfileText(
  user: User | null,
  address: Address | null,
  email: string,
  locale: Locale
): string {
  const t = MESSAGES[locale];
  const lines: string[] = [];
  if (user) {
    lines.push(`${t.lastName}: ${user.name.last}`);
    lines.push(`${t.firstName}: ${user.name.first}`);
    if (user.gender) {
      lines.push(
        `${t.gender}: ${user.gender === "male" ? t.male : t.female}`
      );
    }
    if (user.dob) lines.push(`${t.dob}: ${user.dob}`);
    if (user.username) lines.push(`${t.username}: ${user.username}`);
    if (user.password) lines.push(`${t.password}: ${user.password}`);
    if (user.phone) lines.push(`${t.phone}: ${user.phone}`);
    if (user.id?.value) {
      lines.push(`${user.id.name || t.idFallback}: ${user.id.value}`);
    }
  }
  if (email) lines.push(`${t.email}: ${email}`);
  if (address) {
    if (address.road) lines.push(`${t.road}: ${address.road}`);
    if (address.city) lines.push(`${t.city}: ${address.city}`);
    if (address.state) lines.push(`${t.state}: ${address.state}`);
    if (address.postcode) lines.push(`${t.postcode}: ${address.postcode}`);
    if (address.country) lines.push(`${t.country}: ${address.country}`);
  }
  return lines.join("\n");
}

export function formatProfileJSON(
  user: User | null,
  address: Address | null,
  email: string
): string {
  return JSON.stringify(
    {
      user: user
        ? {
            lastName: user.name.last,
            firstName: user.name.first,
            gender: user.gender,
            birthday: user.dob,
            username: user.username,
            password: user.password,
            phone: user.phone,
            id: user.id?.value
              ? { type: user.id.name, value: user.id.value }
              : undefined,
            email: email || undefined,
          }
        : null,
      address: address || null,
    },
    null,
    2
  );
}
