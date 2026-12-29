"use client";

import { useEffect, useRef, useState } from "react";

import useIP from "@/hooks/useIP";
import useUser from "@/hooks/useUser";
import useCoordinates from "@/hooks/useCoordinates";
import useAddress from "@/hooks/useAddress";
import useHistory from "@/hooks/useHistory";
import useMail from "@/hooks/useMail";

import type { HistoryRecord, TempMailMessage } from "@/app/types";

import { Text, Flex, Box, SegmentedControl } from "@radix-ui/themes";
import { InboxDialog } from "./components/InboxDialog";
import { TopBar } from "./components/TopBar";
import { Toast } from "./components/Toast";
import { Header } from "./components/Header";
import { LeftCard } from "./components/LeftCard";
import { RightCard } from "./components/RightCard";

import { addressService } from "@/services/addressService";
import { userService } from "@/services/userService";
import { getCountryByName, type TaxFreeState } from "@/lib/countries";
import { MESSAGES, type Locale } from "@/lib/i18n";

import { userSignal } from "@/signals/userSignal";
import { detectedIpSignal, queryIpSignal } from "@/signals/ipSignal";
import { addressSignal, coordinatesSignal } from "@/signals/addressSignal";

export default function Home() {
  const [locale, setLocale] = useState<Locale>("zh");
  const [mobileTab, setMobileTab] = useState<"generate" | "profile">("profile");
  const t = MESSAGES[locale];

  // Hydrate persisted language preference
  useEffect(() => {
    const saved = localStorage.getItem("appLocale");
    if (saved === "en" || saved === "zh") {
      setLocale(saved);
    }
  }, []);

  const handleToggleLocale = () => {
    setLocale((prev) => {
      const next: Locale = prev === "zh" ? "en" : "zh";
      localStorage.setItem("appLocale", next);
      return next;
    });
  };

  const { isLoading: ipLoading, error: ipError, data: ipData } = useIP();
  const detectedIp = ipData?.ip || detectedIpSignal.value;

  const [activeQueryIp, setActiveQueryIp] = useState<string>("");
  const queryIp = activeQueryIp || detectedIp;

  const {
    isLoading: coordinatesLoading,
    error: coordinatesError,
    data: coordinates,
  } = useCoordinates(queryIp || null);

  const [userCountry, setUserCountry] = useState<string>("US");

  useEffect(() => {
    const code = coordinates?.countryCode?.toUpperCase();
    if (code && code !== userCountry) {
      setUserCountry(code);
    }
  }, [coordinates?.countryCode, userCountry]);

  const coordinatesForAddress =
    coordinatesLoading || !coordinates ? null : coordinates;

  const {
    isLoading: addressLoading,
    error: addressError,
    data: addressData,
    dataUpdatedAt: addressUpdatedAt,
  } = useAddress(coordinatesForAddress);

  const {
    isLoading: userLoading,
    error: userError,
    refetch: fetchUser,
    data: userData,
    dataUpdatedAt: userUpdatedAt,
  } = useUser(userCountry);

  const [inputIp, setInputIp] = useState<string>("");
  const [inputMode, setInputMode] = useState<string>("ip");
  const [loading, setLoading] = useState(false);
  const [batchLoading, setBatchLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingIpGeneration, setPendingIpGeneration] = useState<{
    ip: string;
    requestedAt: number;
  } | null>(null);

  const {
    history,
    selectedHistory,
    setSelectedHistory,
    addHistoryRecord,
    addHistoryRecords,
    deleteHistoryRecord,
    deleteAllHistory,
    toggleStarred,
    updateNote,
  } = useHistory();

  const {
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
  } = useMail();

  const [inboxOpen, setInboxOpen] = useState(false);

  const isLoading =
    loading ||
    addressLoading ||
    ipLoading ||
    userLoading ||
    coordinatesLoading;

  const hasAddedInitialHistory = useRef(false);

  useEffect(() => {
    if (ipData?.ip) {
      detectedIpSignal.value = ipData.ip;
      if (!activeQueryIp) {
        queryIpSignal.value = ipData.ip;
      }
    }
  }, [ipData, activeQueryIp]);

  useEffect(() => {
    if (
      !hasAddedInitialHistory.current &&
      !ipLoading &&
      !userLoading &&
      !coordinatesLoading &&
      !addressLoading &&
      detectedIp &&
      userData &&
      addressData
    ) {
      userSignal.value = userData;
      addressSignal.value = addressData;
      addHistoryRecord({
        user: userData,
        address: addressData,
        ip: detectedIp,
      });
      hasAddedInitialHistory.current = true;
    }
  }, [
    ipLoading,
    userLoading,
    coordinatesLoading,
    addressLoading,
    detectedIp,
    userData,
    addressData,
    addHistoryRecord,
  ]);

  useEffect(() => {
    if (!pendingIpGeneration) return;
    if (inputMode !== "ip") return;
    if (coordinatesLoading || addressLoading || userLoading) return;
    if (!addressData || !userData) return;
    if (addressUpdatedAt < pendingIpGeneration.requestedAt) return;
    if (userUpdatedAt < pendingIpGeneration.requestedAt) return;

    userSignal.value = userData;
    addressSignal.value = addressData;
    addHistoryRecord({
      user: userData,
      address: addressData,
      ip: pendingIpGeneration.ip,
    });
    setPendingIpGeneration(null);
  }, [
    pendingIpGeneration,
    inputMode,
    coordinatesLoading,
    addressLoading,
    userLoading,
    addressData,
    userData,
    addressUpdatedAt,
    userUpdatedAt,
    addHistoryRecord,
  ]);

  const generateForRegion = async (
    country: string,
    state: string,
    city: string,
    note?: string
  ) => {
    const countryCode = getCountryByName(country)?.code || "US";
    setUserCountry(countryCode);
    const coords = await addressService.getCoordinates(country, state, city);
    coordinatesSignal.value = { ...coords, countryCode };
    const [resolvedAddress, resolvedUser] = await Promise.all([
      addressService.getRandomAddress(coords),
      userService.fetchUser(countryCode),
    ]);
    if (resolvedAddress) {
      addressSignal.value = resolvedAddress;
    }
    if (resolvedUser) {
      userSignal.value = resolvedUser;
    }
    if (resolvedUser && resolvedAddress && detectedIp) {
      addHistoryRecord({
        user: resolvedUser,
        address: resolvedAddress,
        ip: detectedIp,
        note,
      });
    }
    setMobileTab("profile");
  };

  const handleGenerateAddress = async () => {
    setLoading(true);
    setError("");
    try {
      if (inputMode === "address") {
        if (!inputIp) {
          setError(t.selectAddressPrompt);
          return;
        }
        const [country, state, city] = inputIp.split("|");
        try {
          await generateForRegion(country, state, city);
        } catch (err) {
          setError(t.addressFetchFailed);
          console.error(err);
        }
        return;
      }

      const targetIp = inputIp.trim() || detectedIp;
      if (!targetIp) {
        setError(t.enterIpPrompt);
        return;
      }

      queryIpSignal.value = targetIp;
      setActiveQueryIp(targetIp);
      setPendingIpGeneration({ ip: targetIp, requestedAt: Date.now() });

      try {
        await fetchUser();
        setMobileTab("profile");
      } catch (err) {
        setError(t.userFetchFailed);
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTaxFree = async (item: TaxFreeState) => {
    setLoading(true);
    setError("");
    try {
      setInputMode("address");
      setInputIp(`United States|${item.state}|${item.city}`);
      await generateForRegion(
        "United States",
        item.state,
        item.city,
        locale === "zh" ? `免税州·${item.code}` : `Tax-Free · ${item.code}`
      );
    } catch (err) {
      setError(t.addressFetchFailed);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBatchGenerate = async (count: number) => {
    setBatchLoading(true);
    setError("");
    try {
      const baseAddress = addressSignal.value || addressData;
      const code =
        inputMode === "address" && inputIp
          ? getCountryByName(inputIp.split("|")[0])?.code || userCountry
          : userCountry;

      let targetAddress = baseAddress;
      if (inputMode === "address" && inputIp) {
        const [country, state, city] = inputIp.split("|");
        const coords = await addressService.getCoordinates(country, state, city);
        targetAddress = await addressService.getRandomAddress(coords);
      }

      if (!targetAddress) {
        setError(t.addressFetchFailed);
        return;
      }

      const users = await Promise.all(
        Array.from({ length: count }, () => userService.fetchUser(code))
      );

      const batchItems = users.map((u) => ({
        user: u,
        address: targetAddress,
        ip: inputMode === "ip" ? inputIp.trim() || detectedIp : detectedIp,
      }));
      addHistoryRecords(batchItems);

      const last = batchItems[batchItems.length - 1];
      if (last) {
        userSignal.value = last.user;
        addressSignal.value = last.address;
      }
      setMobileTab("generate");
    } catch (err) {
      setError(t.userFetchFailed);
      console.error(err);
    } finally {
      setBatchLoading(false);
    }
  };

  const handleHistoryClick = (record: HistoryRecord) => {
    setSelectedHistory(record.id);
    addressSignal.value = record.address;
    userSignal.value = record.user;
    setMobileTab("profile");
  };

  const handleToastClick = (message: TempMailMessage) => {
    setInboxOpen(true);
    setSelectedMessage(message);
  };

  return (
    <Box>
      <TopBar
        onInboxOpen={() => setInboxOpen(true)}
        unreadCount={unreadCount}
        locale={locale}
        onToggleLocale={handleToggleLocale}
      />

      <Flex
        className="min-h-screen px-4 pb-8"
        direction="column"
        align="center"
        justify="center"
        gap="4"
        style={{
          backgroundImage: "var(--background-image)",
          backgroundSize: "var(--background-size)",
          paddingTop: "72px",
        }}
      >
        <Header
          ipLoading={ipLoading}
          ipError={ipError}
          detectedIp={detectedIp}
          locale={locale}
        />

        {userError && <Text color="red">{t.userFetchFailed}</Text>}

        {/* Mobile tab switcher */}
        <Box className="w-full max-w-[1040px] md:hidden">
          <SegmentedControl.Root
            value={mobileTab}
            onValueChange={(v) => setMobileTab(v as "generate" | "profile")}
            style={{ width: "100%" }}
          >
            <SegmentedControl.Item value="generate">
              {t.mobileTabGenerate}
            </SegmentedControl.Item>
            <SegmentedControl.Item value="profile">
              {t.mobileTabProfile}
            </SegmentedControl.Item>
          </SegmentedControl.Root>
        </Box>

        <Flex
          gap="4"
          style={{ width: "100%", maxWidth: "1040px" }}
          className="flex flex-col md:flex-row items-stretch"
        >
          <LeftCard
            inputIp={inputIp}
            inputMode={inputMode}
            isLoading={isLoading}
            batchLoading={batchLoading}
            history={history}
            selectedHistory={selectedHistory}
            setInputIp={setInputIp}
            setInputMode={setInputMode}
            handleGenerateAddress={handleGenerateAddress}
            onSelectTaxFree={handleSelectTaxFree}
            onBatchGenerate={handleBatchGenerate}
            onHistoryClick={handleHistoryClick}
            onDeleteRecord={deleteHistoryRecord}
            onDeleteAll={deleteAllHistory}
            onToggleStarred={toggleStarred}
            onUpdateNote={updateNote}
            locale={locale}
            className={
              mobileTab === "generate" ? "flex" : "hidden md:flex"
            }
          />

          <Box
            style={{ flex: 1 }}
            className={
              mobileTab === "profile" ? "block w-full" : "hidden md:block w-full"
            }
          >
            <RightCard
              userSignal={userSignal}
              addressSignal={addressSignal}
              isLoading={isLoading}
              error={error}
              addressError={addressError || coordinatesError}
              tempEmail={tempEmail}
              locale={locale}
            />
          </Box>
        </Flex>

        <InboxDialog
          open={inboxOpen}
          onOpenChange={setInboxOpen}
          email={tempEmail}
          emailLoading={emailLoading}
          refreshing={refreshing}
          messages={messages}
          onMessageClick={handleMessageClick}
          selectedMessage={selectedMessage}
          onRefresh={refreshMessages}
          onNewRandom={createNewEmail}
          onSetCustom={setCustomEmail}
          onClearMessages={clearMessages}
          locale={locale}
        />

        {toastMessage && (
          <Toast
            message={toastMessage}
            onClose={() => setToastMessage(null)}
            onClick={() => handleToastClick(toastMessage)}
            locale={locale}
          />
        )}
      </Flex>
    </Box>
  );
}
