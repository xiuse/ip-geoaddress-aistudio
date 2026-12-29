"use client";

import { useState } from "react";
import { Card, Text, Flex, Box, Separator, Button } from "@radix-ui/themes";
import { CopyIcon, CheckIcon, CodeIcon } from "@radix-ui/react-icons";
import { Signal } from "@preact/signals-react";
import { UserInfo } from "./UserInfo";
import { AddressInfo } from "./AddressInfo";
import type { User, Address } from "../types";
import {
  formatProfileText,
  formatProfileJSON,
} from "@/services/historyExportService";
import { MESSAGES, type Locale } from "@/lib/i18n";

interface RightCardProps {
  userSignal: Signal<User | null>;
  addressSignal: Signal<Address | null>;
  isLoading: boolean;
  error: string;
  addressError: Error | null;
  tempEmail: string;
  locale: Locale;
}

export const RightCard = ({
  userSignal,
  addressSignal,
  isLoading,
  error,
  addressError,
  tempEmail,
  locale,
}: RightCardProps) => {
  const t = MESSAGES[locale];
  const [copiedMode, setCopiedMode] = useState<"text" | "json" | null>(null);

  const handleCopyAll = async (mode: "text" | "json") => {
    const content =
      mode === "text"
        ? formatProfileText(
            userSignal.value,
            addressSignal.value,
            tempEmail,
            locale
          )
        : formatProfileJSON(userSignal.value, addressSignal.value, tempEmail);
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const hasData = Boolean(userSignal.value || addressSignal.value);

  return (
    <Card size="4" style={{ flex: 1 }} className="flex-1 w-full">
      <Flex direction="column" gap="3">
        <Flex justify="end" gap="2" wrap="wrap">
          <Button
            size="1"
            variant="soft"
            disabled={!hasData || isLoading}
            onClick={() => void handleCopyAll("text")}
          >
            {copiedMode === "text" ? <CheckIcon /> : <CopyIcon />}
            {copiedMode === "text" ? t.copied : t.copyText}
          </Button>
          <Button
            size="1"
            variant="soft"
            color="gray"
            disabled={!hasData || isLoading}
            onClick={() => void handleCopyAll("json")}
          >
            {copiedMode === "json" ? <CheckIcon /> : <CodeIcon />}
            {copiedMode === "json" ? t.copied : t.copyJson}
          </Button>
        </Flex>

        {(error || addressError) && (
          <Text color="red" size="2">
            {error || (addressError?.message ?? String(addressError))}
          </Text>
        )}

        <Box style={{ width: "100%" }}>
          <Flex direction="column" gap="3">
            <UserInfo
              userSignal={userSignal}
              loading={isLoading}
              email={tempEmail}
              locale={locale}
            />
            <Separator size="4" />
            <AddressInfo
              addressSignal={addressSignal}
              loading={isLoading}
              locale={locale}
            />
          </Flex>
        </Box>
      </Flex>
    </Card>
  );
}
