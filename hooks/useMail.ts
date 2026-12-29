import { useState, useEffect, useRef, useCallback } from "react";
import type { TempMailMessage } from "@/app/types";

interface UseMailReturn {
  tempEmail: string;
  emailLoading: boolean;
  refreshing: boolean;
  messages: TempMailMessage[];
  unreadCount: number;
  selectedMessage: TempMailMessage | null;
  toastMessage: TempMailMessage | null;
  setSelectedMessage: (message: TempMailMessage | null) => void;
  setToastMessage: (message: TempMailMessage | null) => void;
  handleMessageClick: (msg: TempMailMessage) => Promise<void>;
  refreshMessages: () => Promise<void>;
  createNewEmail: () => Promise<void>;
  setCustomEmail: (prefix: string) => Promise<boolean>;
  clearMessages: () => void;
}

export default function useMail(): UseMailReturn {
  const [tempEmail, setTempEmail] = useState<string>("");
  const [emailLoading, setEmailLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [messages, setMessages] = useState<TempMailMessage[]>([]);
  const [selectedMessage, setSelectedMessage] =
    useState<TempMailMessage | null>(null);
  const [toastMessage, setToastMessage] = useState<TempMailMessage | null>(
    null
  );
  const sidTokenRef = useRef<string>("");
  const knownIdsRef = useRef<Set<string>>(new Set());
  const clearedIdsRef = useRef<Set<string>>(new Set());
  const readIdsRef = useRef<Set<string>>(new Set());

  const loadInbox = useCallback(async (sidToken: string, notifyNew: boolean) => {
    try {
      const res = await fetch(
        `/api/mail?action=list&sidToken=${encodeURIComponent(sidToken)}&seq=0`
      );
      if (!res.ok) return;
      const data = (await res.json()) as { messages?: TempMailMessage[] };
      const rawList = Array.isArray(data.messages) ? data.messages : [];
      const list = rawList
        .filter((msg) => !clearedIdsRef.current.has(msg.id))
        .map((msg) => ({
          ...msg,
          seen: msg.seen || readIdsRef.current.has(msg.id),
        }));

      let newest: TempMailMessage | null = null;
      for (const msg of list) {
        if (!knownIdsRef.current.has(msg.id)) {
          knownIdsRef.current.add(msg.id);
          if (notifyNew) {
            newest = msg;
          }
        }
      }
      setMessages(list);
      if (newest) {
        setToastMessage(newest);
      }
    } catch {
      // Ignore transient polling failures
    }
  }, []);

  const createNewEmail = useCallback(async () => {
    setEmailLoading(true);
    try {
      const res = await fetch("/api/mail?action=create");
      if (!res.ok) return;
      const data = (await res.json()) as {
        email?: string;
        sidToken?: string;
      };
      if (!data.email || !data.sidToken) return;

      sidTokenRef.current = data.sidToken;
      knownIdsRef.current = new Set();
      clearedIdsRef.current = new Set();
      readIdsRef.current = new Set();
      setMessages([]);
      setSelectedMessage(null);
      setTempEmail(data.email);
      await loadInbox(data.sidToken, false);
    } catch (error) {
      console.warn("临时邮箱初始化失败:", error);
    } finally {
      setEmailLoading(false);
    }
  }, [loadInbox]);

  const setCustomEmail = useCallback(
    async (prefix: string): Promise<boolean> => {
      const clean = prefix.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
      if (!clean || !sidTokenRef.current) return false;
      setEmailLoading(true);
      try {
        const res = await fetch(
          `/api/mail?action=set&sidToken=${encodeURIComponent(
            sidTokenRef.current
          )}&emailUser=${encodeURIComponent(clean)}`
        );
        if (!res.ok) return false;
        const data = (await res.json()) as {
          email?: string;
          sidToken?: string;
        };
        if (!data.email || !data.sidToken) return false;
        sidTokenRef.current = data.sidToken;
        knownIdsRef.current = new Set();
        clearedIdsRef.current = new Set();
        readIdsRef.current = new Set();
        setMessages([]);
        setSelectedMessage(null);
        setTempEmail(data.email);
        await loadInbox(data.sidToken, false);
        return true;
      } catch {
        return false;
      } finally {
        setEmailLoading(false);
      }
    },
    [loadInbox]
  );

  const refreshMessages = useCallback(async () => {
    if (!sidTokenRef.current) {
      await createNewEmail();
      return;
    }
    setRefreshing(true);
    try {
      await loadInbox(sidTokenRef.current, true);
    } finally {
      setRefreshing(false);
    }
  }, [createNewEmail, loadInbox]);

  const clearMessages = useCallback(() => {
    for (const msg of messages) {
      clearedIdsRef.current.add(msg.id);
    }
    setMessages([]);
    setSelectedMessage(null);
  }, [messages]);

  useEffect(() => {
    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const init = async () => {
      if (cancelled) return;
      await createNewEmail();
      if (!cancelled) {
        pollTimer = setInterval(() => {
          if (sidTokenRef.current) {
            void loadInbox(sidTokenRef.current, true);
          }
        }, 15000);
      }
    };

    void init();

    return () => {
      cancelled = true;
      if (pollTimer) {
        clearInterval(pollTimer);
      }
    };
  }, [createNewEmail, loadInbox]);

  const handleMessageClick = async (msg: TempMailMessage) => {
    readIdsRef.current.add(msg.id);
    const seenMsg = { ...msg, seen: true };
    setSelectedMessage(seenMsg);
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, seen: true } : m))
    );

    if (!sidTokenRef.current) return;
    if (msg.text || (msg.html && msg.html.length > 0)) return;

    try {
      const res = await fetch(
        `/api/mail?action=message&sidToken=${encodeURIComponent(
          sidTokenRef.current
        )}&id=${encodeURIComponent(msg.id)}`
      );
      if (!res.ok) return;
      const data = (await res.json()) as { message?: TempMailMessage };
      if (!data.message) return;
      const fullMessage = { ...data.message, seen: true };
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? fullMessage : m))
      );
      setSelectedMessage(fullMessage);
    } catch (error) {
      console.warn("获取邮件内容失败:", error);
    }
  };

  const unreadCount = messages.filter((m) => !m.seen).length;

  return {
    tempEmail,
    emailLoading,
    refreshing,
    messages,
    unreadCount,
    selectedMessage,
    toastMessage,
    setSelectedMessage,
    setToastMessage,
    handleMessageClick,
    refreshMessages,
    createNewEmail,
    setCustomEmail,
    clearMessages,
  };
}
