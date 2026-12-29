import { useState, useEffect, useCallback } from "react";
import type { HistoryRecord, User, Address } from "@/app/types";

const MAX_HISTORY_RECORDS = 100;

const generateId = () =>
  `history-${Date.now()}-${Math.random().toString(36).substring(2)}`;

function sortRecords(records: HistoryRecord[]): HistoryRecord[] {
  return [...records].sort((a, b) => {
    if (Boolean(a.isStarred) === Boolean(b.isStarred)) {
      return b.timestamp - a.timestamp;
    }
    return (b.isStarred ? 1 : 0) - (a.isStarred ? 1 : 0);
  });
}

interface UseHistoryReturn {
  history: HistoryRecord[];
  selectedHistory: string;
  setSelectedHistory: (id: string) => void;
  addHistoryRecord: (params: {
    user: User;
    address: Address;
    ip: string;
    note?: string;
  }) => void;
  addHistoryRecords: (
    items: Array<{ user: User; address: Address; ip: string; note?: string }>
  ) => void;
  deleteHistoryRecord: (id: string) => void;
  deleteAllHistory: () => void;
  toggleStarred: (id: string) => void;
  updateNote: (id: string, note: string) => void;
}

export default function useHistory(): UseHistoryReturn {
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [selectedHistory, setSelectedHistory] = useState<string>("");
  const [hydrated, setHydrated] = useState(false);

  // Load history from localStorage on client
  useEffect(() => {
    const savedHistory = localStorage.getItem("addressHistory");
    if (savedHistory) {
      try {
        const parsedHistory = JSON.parse(savedHistory) as HistoryRecord[];
        const validHistory = parsedHistory.map((record) => ({
          ...record,
          id:
            record.id && record.id.startsWith("history-")
              ? record.id
              : generateId(),
        }));
        setHistory(sortRecords(validHistory));
      } catch (e) {
        console.error("Failed to parse history:", e);
        setHistory([]);
      }
    }
    setHydrated(true);
  }, []);

  // Persist history to localStorage after initial load
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("addressHistory", JSON.stringify(history));
  }, [history, hydrated]);

  const addHistoryRecord = useCallback(
    ({
      user,
      address,
      ip,
      note,
    }: {
      user: User;
      address: Address;
      ip: string;
      note?: string;
    }) => {
      const timestamp = Date.now();
      const newRecord: HistoryRecord = {
        id: `history-${timestamp}-${Math.random().toString(36).substring(2)}`,
        user,
        address,
        ip,
        timestamp,
        isStarred: false,
        note,
      };

      setHistory((prev) =>
        sortRecords([newRecord, ...prev.slice(0, MAX_HISTORY_RECORDS - 1)])
      );
      setSelectedHistory(newRecord.id);
    },
    []
  );

  const addHistoryRecords = useCallback(
    (
      items: Array<{ user: User; address: Address; ip: string; note?: string }>
    ) => {
      if (items.length === 0) return;
      const now = Date.now();
      const created: HistoryRecord[] = items.map((item, idx) => ({
        id: `history-${now}-${idx}-${Math.random().toString(36).substring(2)}`,
        user: item.user,
        address: item.address,
        ip: item.ip,
        timestamp: now + idx,
        isStarred: false,
        note: item.note,
      }));
      setHistory((prev) =>
        sortRecords([...created, ...prev]).slice(0, MAX_HISTORY_RECORDS)
      );
      setSelectedHistory(created[created.length - 1].id);
    },
    []
  );

  const toggleStarred = useCallback((id: string) => {
    setHistory((prev) =>
      sortRecords(
        prev.map((record) =>
          record.id === id
            ? { ...record, isStarred: !record.isStarred }
            : record
        )
      )
    );
  }, []);

  const updateNote = useCallback((id: string, note: string) => {
    setHistory((prev) =>
      prev.map((record) =>
        record.id === id
          ? { ...record, note: note.trim() || undefined }
          : record
      )
    );
  }, []);

  const deleteHistoryRecord = useCallback(
    (id: string) => {
      setHistory((prev) => prev.filter((record) => record.id !== id));
      if (selectedHistory === id) {
        setSelectedHistory("");
      }
    },
    [selectedHistory]
  );

  const deleteAllHistory = useCallback(() => {
    setHistory([]);
    setSelectedHistory("");
  }, []);

  return {
    history,
    selectedHistory,
    setSelectedHistory,
    addHistoryRecord,
    addHistoryRecords,
    deleteHistoryRecord,
    deleteAllHistory,
    toggleStarred,
    updateNote,
  };
}
