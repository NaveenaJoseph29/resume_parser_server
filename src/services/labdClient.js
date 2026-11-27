// Talks to the labd chat API. The key is read from the environment on the server and never sent to a browser.
const LABD_URL = "https://agent.thedevlabs.io/v1/api/chat";

// Messages for the statuses labd documents. Any other error becomes a 502 from our server.
const KNOWN_ERRORS = {
  401: "The labd key is wrong or has been revoked.",
  402: "The labd allowance is used up for this month.",
  403: "The labd API is switched off for this account.",
  429: "Too many requests right now. Try again in a minute.",
};

export class LabdError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "LabdError";
    this.status = status;
  }
}

// messages: [{ role: "user" | "assistant", content: string }], ending on the user.
// labd keeps no memory between calls, so send every earlier turn each time.
export async function askLabd(messages) {
  const key = process.env.LABD_API_KEY;
  if (!key) {
    throw new LabdError(500, "The server is missing LABD_API_KEY.");
  }

  let res;
  try {
    res = await fetch(LABD_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages }),
    });
  } catch {
    throw new LabdError(502, "Could not reach labd. Check the server's internet connection.");
  }

  if (!res.ok) {
    const status = KNOWN_ERRORS[res.status] ? res.status : 502;
    throw new LabdError(status, KNOWN_ERRORS[res.status] ?? `labd returned an error (${res.status}).`);
  }

  const data = await res.json();
  const text = data?.message?.content;
  if (typeof text !== "string") {
    throw new LabdError(502, "labd replied in an unexpected format.");
  }

  return { text, percentLeft: data.credits?.percentLeft ?? null };
}
