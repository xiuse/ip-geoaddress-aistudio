"use client";

import { DataList } from "@radix-ui/themes";
import { Signal } from "@preact/signals-react";
import { User } from "../types";
import { InfoItem } from "./InfoItem";
import { MESSAGES, type Locale } from "@/lib/i18n";

interface UserInfoProps {
  userSignal: Signal<User | null>;
  loading: boolean;
  email: string;
  locale: Locale;
}

interface UserField {
  id: string;
  label: string;
  getValue: (user: User, email: string) => string;
}

export function UserInfo({
  userSignal,
  loading,
  email,
  locale,
}: Readonly<UserInfoProps>) {
  const t = MESSAGES[locale];
  const user = userSignal.value;

  const userFields: UserField[] = [
    {
      id: "last",
      label: t.lastName,
      getValue: (u) => u.name.last,
    },
    {
      id: "first",
      label: t.firstName,
      getValue: (u) => u.name.first,
    },
    ...(user?.gender
      ? [
          {
            id: "gender",
            label: t.gender,
            getValue: (u: User) => (u.gender === "male" ? t.male : t.female),
          },
        ]
      : []),
    ...(user?.dob
      ? [
          {
            id: "dob",
            label: t.dob,
            getValue: (u: User) => u.dob || "",
          },
        ]
      : []),
    ...(user?.username
      ? [
          {
            id: "username",
            label: t.username,
            getValue: (u: User) => u.username || "",
          },
        ]
      : []),
    ...(user?.password
      ? [
          {
            id: "password",
            label: t.password,
            getValue: (u: User) => u.password || "",
          },
        ]
      : []),
    {
      id: "phone",
      label: t.phone,
      getValue: (u) => u.phone,
    },
    ...(user?.id?.value
      ? [
          {
            id: "id",
            label: user.id.name || t.idFallback,
            getValue: (u: User) => u.id.value,
          },
        ]
      : []),
    {
      id: "email",
      label: t.email,
      getValue: (_, e) => e,
    },
  ];

  return (
    <DataList.Root>
      {userFields.map((field) => (
        <InfoItem
          key={field.id}
          label={field.label}
          value={user ? field.getValue(user, email) : undefined}
          loading={loading}
        />
      ))}
    </DataList.Root>
  );
}
