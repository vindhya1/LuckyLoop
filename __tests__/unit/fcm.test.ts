import { normalizeFirebasePrivateKey, sendFcmAttireNotification } from "@/lib/fcm";

const normalizedPrivateKey = "-----BEGIN PRIVATE KEY-----\nabc123\n-----END PRIVATE KEY-----\n";

describe("sendFcmAttireNotification", () => {
  it("returns disabled status when no browser token exists", async () => {
    await expect(sendFcmAttireNotification(undefined, "Wear a jacket.")).resolves.toEqual({
      sent: false,
      detail: "Browser notifications are not enabled."
    });
  });

  it("returns preview status when Firebase admin env vars are missing", async () => {
    delete process.env.FIREBASE_PROJECT_ID;
    delete process.env.FIREBASE_CLIENT_EMAIL;
    delete process.env.FIREBASE_PRIVATE_KEY;

    await expect(sendFcmAttireNotification("fake-token", "Wear a jacket.")).resolves.toEqual({
      sent: false,
      detail: "FCM preview generated. Check Firebase admin env vars to send browser notifications."
    });
  });
});

describe("normalizeFirebasePrivateKey", () => {
  it("converts escaped newlines in a private key", () => {
    expect(normalizeFirebasePrivateKey("-----BEGIN PRIVATE KEY-----\\nabc123\\n-----END PRIVATE KEY-----\\n")).toBe(normalizedPrivateKey);
  });

  it("strips wrapping quotes from copied env values", () => {
    expect(normalizeFirebasePrivateKey("\"-----BEGIN PRIVATE KEY-----\\nabc123\\n-----END PRIVATE KEY-----\\n\"")).toBe(normalizedPrivateKey);
  });

  it("extracts the key from a copied service account JSON value", () => {
    const serviceAccountJson = JSON.stringify({
      private_key: "-----BEGIN PRIVATE KEY-----\\nabc123\\n-----END PRIVATE KEY-----\\n"
    });

    expect(normalizeFirebasePrivateKey(serviceAccountJson)).toBe(normalizedPrivateKey);
  });

  it("accepts the alternate service account JSON env value shape", () => {
    const serviceAccountJson = JSON.stringify({
      private_key: "-----BEGIN PRIVATE KEY-----\\nabc123\\n-----END PRIVATE KEY-----\\n"
    });

    expect(normalizeFirebasePrivateKey(serviceAccountJson)).toBe(normalizedPrivateKey);
  });
});
