"use client";

import { useMemo, useState } from "react";
import {
  Text,
  Box,
  IconButton,
  Separator,
  ScrollArea,
  Badge,
  Button,
  Flex,
  TextField,
  Select,
} from "@radix-ui/themes";
import {
  TrashIcon,
  DownloadIcon,
  StarIcon,
  StarFilledIcon,
  MagnifyingGlassIcon,
  Pencil1Icon,
  CheckIcon,
  Cross2Icon,
} from "@radix-ui/react-icons";
import type { HistoryRecord } from "../types";
import {
  exportHistory,
  exportHistoryCSV,
  exportHistoryExcel,
  getExportFileName,
  downloadBlob,
} from "@/services/historyExportService";
import { getCountryFlag } from "@/lib/countries";
import { MESSAGES, type Locale } from "@/lib/i18n";

interface HistoryListProps {
  history: HistoryRecord[];
  selectedHistory: string | null;
  onHistoryClick: (record: HistoryRecord) => void;
  onDeleteRecord: (id: string) => void;
  onDeleteAll: () => void;
  onToggleStarred: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  locale: Locale;
}

export function HistoryList({
  history,
  selectedHistory,
  onHistoryClick,
  onDeleteRecord,
  onDeleteAll,
  onToggleStarred,
  onUpdateNote,
  locale,
}: Readonly<HistoryListProps>) {
  const t = MESSAGES[locale];
  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("ALL");
  const [starredOnly, setStarredOnly] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const availableCountries = useMemo(() => {
    const set = new Set<string>();
    for (const r of history) {
      if (r.address?.country) set.add(r.address.country);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [history]);

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((record) => {
      if (starredOnly && !record.isStarred) return false;
      if (
        countryFilter !== "ALL" &&
        record.address?.country !== countryFilter
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        record.user.name.first,
        record.user.name.last,
        record.user.username,
        record.address.road,
        record.address.city,
        record.address.state,
        record.address.country,
        record.ip,
        record.note,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [history, search, countryFilter, starredOnly]);

  const handleStartEditNote = (record: HistoryRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(record.id);
    setNoteDraft(record.note || "");
  };

  const handleSaveNote = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    onUpdateNote(id, noteDraft);
    setEditingId(null);
    setNoteDraft("");
  };

  const handleCancelNote = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
    setNoteDraft("");
  };

  const exportTarget =
    filteredHistory.length > 0 ? filteredHistory : history;

  return (
    <Box style={{ flex: 1, minHeight: "260px", position: "relative" }}>
      <Flex direction="column" gap="2" style={{ height: "100%" }}>
        <Flex justify="between" align="center">
          <Text size="2" color="gray">
            {t.historyTitle} ({filteredHistory.length}/{history.length})
          </Text>
          <Button
            size="1"
            variant={starredOnly ? "solid" : "soft"}
            color={starredOnly ? "amber" : "gray"}
            onClick={() => setStarredOnly((v) => !v)}
          >
            {starredOnly ? <StarFilledIcon /> : <StarIcon />}
            {t.filterStarredOnly}
          </Button>
        </Flex>

        {/* 搜索与国家筛选 */}
        <Flex gap="2" wrap="wrap">
          <TextField.Root
            size="1"
            placeholder={t.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: "150px" }}
          >
            <TextField.Slot>
              <MagnifyingGlassIcon />
            </TextField.Slot>
          </TextField.Root>
          <Select.Root value={countryFilter} onValueChange={setCountryFilter} size="1">
            <Select.Trigger style={{ maxWidth: "145px" }} />
            <Select.Content>
              <Select.Item value="ALL">{t.filterAllCountries}</Select.Item>
              {availableCountries.map((countryName) => (
                <Select.Item key={countryName} value={countryName}>
                  {getCountryFlag(countryName)} {countryName}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </Flex>

        <ScrollArea
          type="hover"
          scrollbars="vertical"
          style={{ flex: 1, maxHeight: "340px" }}
        >
          <Flex direction="column" gap="2" pr="3">
            {filteredHistory.length === 0 ? (
              <Box
                style={{
                  minHeight: "100px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text size="2" color="gray" align="center">
                  {history.length === 0 ? t.historyEmpty : t.historyNoMatch}
                </Text>
              </Box>
            ) : (
              filteredHistory.map((record) => {
                const flag = getCountryFlag(record.address.country);
                return (
                  <Box
                    key={record.id}
                    style={{
                      padding: "8px 10px",
                      borderRadius: "6px",
                      cursor: "pointer",
                      transition: "background-color 0.2s",
                      backgroundColor:
                        selectedHistory === record.id
                          ? "var(--gray-a6)"
                          : undefined,
                    }}
                    className="hover:bg-[var(--gray-a4)]"
                    onClick={() => onHistoryClick(record)}
                  >
                    <Flex align="center" justify="between" gap="2">
                      <Flex
                        direction="column"
                        gap="1"
                        style={{ flex: 1, minWidth: 0 }}
                      >
                        <Flex align="center" gap="2">
                          <Text
                            size="2"
                            weight="medium"
                            style={{
                              flex: 1,
                              minWidth: 0,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {flag ? `${flag} ` : ""}
                            {record.user.name.last} {record.user.name.first}
                          </Text>
                          <Badge size="1" variant="soft" color="gray">
                            {new Date(record.timestamp).toLocaleDateString()}
                          </Badge>
                        </Flex>

                        {editingId === record.id ? (
                          <Flex
                            gap="1"
                            align="center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <TextField.Root
                              size="1"
                              placeholder={t.notePlaceholder}
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSaveNote(record.id);
                              }}
                              style={{ flex: 1 }}
                            />
                            <IconButton
                              size="1"
                              color="green"
                              variant="soft"
                              aria-label={t.saveNote}
                              onClick={(e) => handleSaveNote(record.id, e)}
                            >
                              <CheckIcon />
                            </IconButton>
                            <IconButton
                              size="1"
                              color="gray"
                              variant="ghost"
                              aria-label={t.cancel}
                              onClick={handleCancelNote}
                            >
                              <Cross2Icon />
                            </IconButton>
                          </Flex>
                        ) : (
                          record.note && (
                            <Badge
                              size="1"
                              variant="surface"
                              color="cyan"
                              style={{ alignSelf: "flex-start" }}
                            >
                              {record.note}
                            </Badge>
                          )
                        )}
                      </Flex>

                      <Flex gap="1" align="center">
                        <IconButton
                          size="1"
                          color="gray"
                          variant="ghost"
                          aria-label={t.editNote}
                          onClick={(e) => handleStartEditNote(record, e)}
                        >
                          <Pencil1Icon />
                        </IconButton>
                        <IconButton
                          size="1"
                          color="amber"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleStarred(record.id);
                          }}
                        >
                          {record.isStarred ? <StarFilledIcon /> : <StarIcon />}
                        </IconButton>
                        <IconButton
                          size="1"
                          color="red"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteRecord(record.id);
                          }}
                        >
                          <TrashIcon />
                        </IconButton>
                      </Flex>
                    </Flex>
                  </Box>
                );
              })
            )}
          </Flex>
        </ScrollArea>

        {history.length > 0 && (
          <>
            <Separator size="4" my="1" />
            <Flex justify="between" align="center" wrap="wrap" gap="2">
              <Flex gap="2" wrap="wrap">
                <Button
                  size="1"
                  variant="soft"
                  onClick={() =>
                    downloadBlob(
                      exportHistory(exportTarget),
                      getExportFileName("json")
                    )
                  }
                >
                  <DownloadIcon />
                  {t.exportJson}
                </Button>
                <Button
                  size="1"
                  variant="soft"
                  color="teal"
                  onClick={() =>
                    downloadBlob(
                      exportHistoryCSV(exportTarget),
                      getExportFileName("csv")
                    )
                  }
                >
                  <DownloadIcon />
                  {t.exportCsv}
                </Button>
                <Button
                  size="1"
                  variant="soft"
                  color="green"
                  onClick={() =>
                    downloadBlob(
                      exportHistoryExcel(exportTarget),
                      getExportFileName("xlsx")
                    )
                  }
                >
                  <DownloadIcon />
                  {t.exportExcel}
                </Button>
              </Flex>
              <Button size="1" color="red" variant="soft" onClick={onDeleteAll}>
                <TrashIcon />
                {t.deleteAll}
              </Button>
            </Flex>
          </>
        )}
      </Flex>
    </Box>
  );
}
