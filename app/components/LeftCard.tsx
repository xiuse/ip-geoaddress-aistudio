"use client";

import { useState } from "react";
import {
  Card,
  Text,
  Flex,
  Box,
  TextField,
  Button,
  SegmentedControl,
  Separator,
  Select,
} from "@radix-ui/themes";
import { ReloadIcon, LayersIcon } from "@radix-ui/react-icons";
import { AddressSelector } from "./AddressSelector";
import { HistoryList } from "./HistoryList";
import { HistoryRecord } from "../types";
import { detectedIpSignal } from "@/signals/ipSignal";
import { TAX_FREE_STATES, type TaxFreeState } from "@/lib/countries";
import { MESSAGES, type Locale } from "@/lib/i18n";

interface LeftCardProps {
  inputIp: string;
  inputMode: string;
  isLoading: boolean;
  batchLoading: boolean;
  history: HistoryRecord[];
  selectedHistory: string | null;
  setInputIp: (value: string) => void;
  setInputMode: (value: string) => void;
  handleGenerateAddress: () => Promise<void>;
  onSelectTaxFree: (item: TaxFreeState) => Promise<void>;
  onBatchGenerate: (count: number) => Promise<void>;
  onHistoryClick: (record: HistoryRecord) => void;
  onDeleteRecord: (id: string) => void;
  onDeleteAll: () => void;
  onToggleStarred: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  locale: Locale;
  className?: string;
}

export const LeftCard = ({
  inputIp,
  inputMode,
  isLoading,
  batchLoading,
  history,
  selectedHistory,
  setInputIp,
  setInputMode,
  handleGenerateAddress,
  onSelectTaxFree,
  onBatchGenerate,
  onHistoryClick,
  onDeleteRecord,
  onDeleteAll,
  onToggleStarred,
  onUpdateNote,
  locale,
  className = "flex",
}: LeftCardProps) => {
  const t = MESSAGES[locale];
  const [batchCount, setBatchCount] = useState("5");

  return (
    <Card size="4" style={{ flex: 2 }} className={`w-full ${className}`}>
      <Flex direction="column" gap="3" style={{ flex: 1 }}>
        <Box>
          <Flex gap="2" wrap="wrap" align="center">
            <SegmentedControl.Root
              value={inputMode}
              onValueChange={(value) => {
                setInputMode(value);
                setInputIp("");
              }}
              size="2"
            >
              <SegmentedControl.Item value="ip">
                {t.modeIp}
              </SegmentedControl.Item>
              <SegmentedControl.Item value="address">
                {t.modeAddress}
              </SegmentedControl.Item>
            </SegmentedControl.Root>

            {inputMode === "address" ? (
              <Flex style={{ flex: 1, minWidth: "150px" }}>
                <AddressSelector onSelect={setInputIp} locale={locale}>
                  <TextField.Root
                    size="2"
                    placeholder={t.selectAddressPlaceholder}
                    value={inputIp}
                    onChange={(e) => setInputIp(e.target.value)}
                    style={{ flex: 1 }}
                  />
                </AddressSelector>
              </Flex>
            ) : (
              <TextField.Root
                size="2"
                placeholder={detectedIpSignal.value}
                value={inputIp}
                onChange={(e) => setInputIp(e.target.value)}
                style={{ flex: 1, minWidth: "150px" }}
              />
            )}

            <Button
              size="2"
              onClick={() => void handleGenerateAddress()}
              disabled={isLoading || batchLoading}
            >
              <Text>{isLoading ? t.generating : t.generate}</Text>
              <ReloadIcon className={isLoading ? "animate-spin" : ""} />
            </Button>
          </Flex>
        </Box>

        {/* 美国免税州快捷按钮 */}
        <Flex gap="2" align="center" wrap="wrap">
          <Text size="1" color="gray">
            {t.taxFreeLabel}:
          </Text>
          {TAX_FREE_STATES.map((item) => (
            <Button
              key={item.code}
              size="1"
              variant="soft"
              color="cyan"
              disabled={isLoading || batchLoading}
              onClick={() => void onSelectTaxFree(item)}
            >
              {locale === "zh" ? item.labelZh : item.labelEn}
            </Button>
          ))}
        </Flex>

        {/* 批量生成 */}
        <Flex gap="2" align="center" wrap="wrap">
          <Text size="1" color="gray">
            {t.batchTitle}:
          </Text>
          <Select.Root value={batchCount} onValueChange={setBatchCount} size="1">
            <Select.Trigger />
            <Select.Content>
              <Select.Item value="5">5</Select.Item>
              <Select.Item value="10">10</Select.Item>
              <Select.Item value="20">20</Select.Item>
            </Select.Content>
          </Select.Root>
          <Button
            size="1"
            variant="outline"
            disabled={isLoading || batchLoading}
            onClick={() => void onBatchGenerate(Number(batchCount))}
          >
            <LayersIcon />
            {batchLoading ? t.generating : t.batchRun}
          </Button>
        </Flex>

        <Separator size="4" />

        <HistoryList
          history={history}
          selectedHistory={selectedHistory}
          onHistoryClick={onHistoryClick}
          onDeleteRecord={onDeleteRecord}
          onDeleteAll={onDeleteAll}
          onToggleStarred={onToggleStarred}
          onUpdateNote={onUpdateNote}
          locale={locale}
        />
      </Flex>
    </Card>
  );
};
