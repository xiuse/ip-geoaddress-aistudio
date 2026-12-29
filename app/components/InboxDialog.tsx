"use client";

import { useState } from "react";
import {
  Dialog,
  Text,
  Button,
  ScrollArea,
  Tabs,
  Box,
  Flex,
  Card,
  Badge,
  Heading,
  TextField,
} from "@radix-ui/themes";
import {
  EnvelopeClosedIcon,
  ReloadIcon,
  TrashIcon,
  PlusIcon,
} from "@radix-ui/react-icons";
import type { TempMailMessage } from "../types";
import { MESSAGES, type Locale } from "@/lib/i18n";

interface InboxDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
  emailLoading: boolean;
  refreshing: boolean;
  messages: TempMailMessage[];
  onMessageClick: (msg: TempMailMessage) => void;
  selectedMessage: TempMailMessage | null;
  onRefresh: () => Promise<void>;
  onNewRandom: () => Promise<void>;
  onSetCustom: (prefix: string) => Promise<boolean>;
  onClearMessages: () => void;
  locale: Locale;
}

export function InboxDialog({
  open,
  onOpenChange,
  email,
  emailLoading,
  refreshing,
  messages,
  onMessageClick,
  selectedMessage,
  onRefresh,
  onNewRandom,
  onSetCustom,
  onClearMessages,
  locale,
}: Readonly<InboxDialogProps>) {
  const t = MESSAGES[locale];
  const [customPrefix, setCustomPrefix] = useState("");
  const [changing, setChanging] = useState(false);

  const handleApplyCustom = async () => {
    if (!customPrefix.trim()) return;
    setChanging(true);
    try {
      const ok = await onSetCustom(customPrefix);
      if (ok) setCustomPrefix("");
    } finally {
      setChanging(false);
    }
  };

  const sandboxHtml = (html: string) => `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body {
        margin: 12px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        font-size: 14px;
        line-height: 1.5;
        color: #1f2937;
        background: #ffffff;
        word-break: break-word;
      }
      img { max-width: 100%; height: auto; }
      a { color: #0284c7; }
    </style>
  </head>
  <body>${html}</body>
</html>`;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Content
        style={{
          maxWidth: 1000,
          width: "95vw",
          height: "84vh",
          padding: "20px",
        }}
      >
        <Dialog.Title className="sr-only">{t.inbox}</Dialog.Title>
        <Flex direction="column" gap="3" style={{ height: "100%" }}>
          {/* 顶部区域 */}
          <Flex justify="between" align="center" wrap="wrap" gap="2">
            <Flex align="center" gap="2" wrap="wrap">
              <Heading as="h3" size="4">
                {t.inbox}
              </Heading>
              <EnvelopeClosedIcon width="20" height="20" />
              <Text size="2" color="gray">
                ·
              </Text>
              <Text size="2" weight="medium">
                {email || t.inboxNotCreated}
              </Text>
              <Badge
                size="1"
                color={email ? "green" : "gray"}
                radius="full"
              >
                {email ? t.inboxOnline : t.inboxUnavailable}
              </Badge>
            </Flex>
            <Dialog.Close>
              <Button variant="soft" color="gray" size="2">
                {t.inboxClose}
              </Button>
            </Dialog.Close>
          </Flex>

          {/* 邮箱操作栏 */}
          <Flex gap="2" wrap="wrap" align="center">
            <Button
              size="1"
              variant="soft"
              onClick={() => void onRefresh()}
              disabled={refreshing || emailLoading}
            >
              <ReloadIcon className={refreshing ? "animate-spin" : ""} />
              {t.inboxRefresh}
            </Button>
            <Button
              size="1"
              variant="soft"
              onClick={() => void onNewRandom()}
              disabled={emailLoading}
            >
              <PlusIcon />
              {t.inboxNewRandom}
            </Button>
            <Flex gap="1" align="center">
              <TextField.Root
                size="1"
                placeholder={t.inboxCustomPlaceholder}
                value={customPrefix}
                onChange={(e) => setCustomPrefix(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleApplyCustom();
                }}
                style={{ width: "145px" }}
              />
              <Button
                size="1"
                variant="outline"
                disabled={!customPrefix.trim() || changing || emailLoading}
                onClick={() => void handleApplyCustom()}
              >
                {t.inboxSetCustom}
              </Button>
            </Flex>
            <Button
              size="1"
              variant="soft"
              color="red"
              disabled={messages.length === 0}
              onClick={onClearMessages}
            >
              <TrashIcon />
              {t.inboxClear}
            </Button>
          </Flex>

          {/* 主要内容区域 */}
          <Flex
            gap="3"
            style={{ flex: 1, minHeight: 0 }}
            className="flex-col md:flex-row"
          >
            {/* 邮件列表 */}
            <Card className="w-full md:w-[300px]" style={{ maxHeight: "100%" }}>
              <ScrollArea
                type="hover"
                scrollbars="vertical"
                style={{ height: "100%", maxHeight: "62vh" }}
              >
                <Flex direction="column" gap="2" style={{ minHeight: "100%" }}>
                  {messages.length === 0 ? (
                    <Flex
                      align="center"
                      justify="center"
                      style={{ flex: 1, minHeight: "120px" }}
                    >
                      <Text color="gray">{t.inboxEmpty}</Text>
                    </Flex>
                  ) : (
                    messages.map((msg) => (
                      <Card
                        key={msg.id}
                        variant="surface"
                        style={{
                          cursor: "pointer",
                          backgroundColor:
                            selectedMessage?.id === msg.id
                              ? "var(--accent-3)"
                              : undefined,
                        }}
                        onClick={() => void onMessageClick(msg)}
                      >
                        <Flex direction="column" gap="1" p="2">
                          <Flex justify="between" align="center" gap="2">
                            <Text
                              weight="bold"
                              size="2"
                              style={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {!msg.seen && (
                                <span
                                  className="inline-block w-2 h-2 rounded-full bg-red-500 mr-1.5"
                                  aria-hidden="true"
                                />
                              )}
                              {msg.subject || t.noSubject}
                            </Text>
                          </Flex>
                          <Text size="1" color="gray">
                            {msg.from.name} ({msg.from.address})
                          </Text>
                          <Text size="1" color="gray">
                            {new Date(msg.createdAt).toLocaleString()}
                          </Text>
                        </Flex>
                      </Card>
                    ))
                  )}
                </Flex>
              </ScrollArea>
            </Card>

            {/* 邮件内容 */}
            <Card style={{ flex: 1, minHeight: 0 }}>
              {selectedMessage ? (
                <Tabs.Root
                  defaultValue={
                    selectedMessage.html?.length > 0 ? "html" : "text"
                  }
                  key={selectedMessage.id}
                >
                  <Tabs.List>
                    {selectedMessage.html?.length > 0 && (
                      <Tabs.Trigger value="html">
                        {t.inboxTabHtml}
                      </Tabs.Trigger>
                    )}
                    {selectedMessage.text && (
                      <Tabs.Trigger value="text">
                        {t.inboxTabText}
                      </Tabs.Trigger>
                    )}
                  </Tabs.List>

                  <Box py="3">
                    {selectedMessage.html?.length > 0 && (
                      <Tabs.Content value="html">
                        <iframe
                          title={selectedMessage.subject || t.inboxTabHtml}
                          sandbox=""
                          srcDoc={sandboxHtml(
                            selectedMessage.html.join("\n")
                          )}
                          className="w-full rounded-md border border-gray-200 dark:border-gray-700 bg-white"
                          style={{ height: "calc(84vh - 220px)" }}
                        />
                      </Tabs.Content>
                    )}
                    {selectedMessage.text && (
                      <Tabs.Content value="text">
                        <ScrollArea
                          type="hover"
                          scrollbars="vertical"
                          style={{ height: "calc(84vh - 220px)" }}
                        >
                          <pre
                            style={{
                              whiteSpace: "pre-wrap",
                              wordWrap: "break-word",
                              margin: 0,
                              fontFamily: "var(--font-mono)",
                              fontSize: "14px",
                            }}
                          >
                            {selectedMessage.text}
                          </pre>
                        </ScrollArea>
                      </Tabs.Content>
                    )}
                  </Box>
                </Tabs.Root>
              ) : (
                <Flex
                  align="center"
                  justify="center"
                  style={{ height: "100%", minHeight: "160px" }}
                >
                  <Text color="gray">{t.inboxSelectHint}</Text>
                </Flex>
              )}
            </Card>
          </Flex>
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  );
}
