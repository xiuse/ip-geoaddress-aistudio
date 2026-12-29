import { NextRequest, NextResponse } from "next/server";

const GUERRILLA_BASE = "https://api.guerrillamail.com/ajax.php";

interface GuerrillaMessage {
  mail_id: string | number;
  mail_from?: string;
  mail_subject?: string;
  mail_excerpt?: string;
  mail_body?: string;
  mail_read?: number | string;
  mail_timestamp?: number | string;
}

function toIsoTimestamp(value: number | string | undefined): string {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    return new Date().toISOString();
  }
  return new Date(num * 1000).toISOString();
}

function mapMessage(msg: GuerrillaMessage) {
  const body = msg.mail_body || msg.mail_excerpt || "";
  const fromAddress = msg.mail_from || "";
  const fromName = fromAddress.split("@")[0] || fromAddress;
  const createdAt = toIsoTimestamp(msg.mail_timestamp);
  const looksHtml = /<[a-z][\s\S]*>/i.test(body);

  return {
    id: String(msg.mail_id),
    subject: msg.mail_subject || "",
    intro: msg.mail_excerpt || "",
    seen: Boolean(Number(msg.mail_read)),
    from: {
      address: fromAddress,
      name: fromName,
    },
    createdAt,
    updatedAt: createdAt,
    html: looksHtml ? [body] : [],
    text: looksHtml ? "" : body,
    cc: [],
    bcc: [],
    flagged: false,
    isDeleted: false,
    verifications: [],
    retention: true,
    retentionDate: createdAt,
  };
}

export async function GET(request: NextRequest) {
  const action = request.nextUrl.searchParams.get("action") || "create";

  try {
    if (action === "create") {
      const res = await fetch(`${GUERRILLA_BASE}?f=get_email_address`, {
        cache: "no-store",
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: "Temporary email provider unavailable" },
          { status: 502 }
        );
      }
      const data = (await res.json()) as {
        email_addr?: string;
        sid_token?: string;
      };
      if (!data.email_addr || !data.sid_token) {
        return NextResponse.json(
          { error: "Failed to allocate temporary email" },
          { status: 502 }
        );
      }
      return NextResponse.json({
        email: data.email_addr,
        sidToken: data.sid_token,
      });
    }

    const sidToken = request.nextUrl.searchParams.get("sidToken");
    if (!sidToken) {
      return NextResponse.json({ error: "Missing sidToken" }, { status: 400 });
    }

    if (action === "set") {
      const emailUser = (request.nextUrl.searchParams.get("emailUser") || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, "");
      if (!emailUser) {
        return NextResponse.json(
          { error: "Invalid email prefix" },
          { status: 400 }
        );
      }
      const url = `${GUERRILLA_BASE}?f=set_email_user&email_user=${encodeURIComponent(
        emailUser
      )}&sid_token=${encodeURIComponent(sidToken)}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) {
        return NextResponse.json(
          { error: "Failed to change email address" },
          { status: 502 }
        );
      }
      const data = (await res.json()) as {
        email_addr?: string;
        sid_token?: string;
      };
      if (!data.email_addr || !data.sid_token) {
        return NextResponse.json(
          { error: "Failed to update email address" },
          { status: 502 }
        );
      }
      return NextResponse.json({
        email: data.email_addr,
        sidToken: data.sid_token,
      });
    }

    if (action === "list") {
      const seq = request.nextUrl.searchParams.get("seq") || "0";
      const url = `${GUERRILLA_BASE}?f=check_email&seq=${encodeURIComponent(
        seq
      )}&sid_token=${encodeURIComponent(sidToken)}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) {
        return NextResponse.json({ messages: [] });
      }
      const data = (await res.json()) as { list?: GuerrillaMessage[] };
      const messages = Array.isArray(data.list)
        ? data.list.map(mapMessage)
        : [];
      return NextResponse.json({ messages });
    }

    if (action === "message") {
      const id = request.nextUrl.searchParams.get("id");
      if (!id) {
        return NextResponse.json({ error: "Missing id" }, { status: 400 });
      }
      const url = `${GUERRILLA_BASE}?f=fetch_email&email_id=${encodeURIComponent(
        id
      )}&sid_token=${encodeURIComponent(sidToken)}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) {
        return NextResponse.json(
          { error: "Failed to fetch message" },
          { status: 502 }
        );
      }
      const data = (await res.json()) as GuerrillaMessage;
      return NextResponse.json({ message: mapMessage(data) });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.warn("Mail API error:", error);
    return NextResponse.json(
      { error: "Temporary email service unavailable" },
      { status: 502 }
    );
  }
}
