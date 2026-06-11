import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";

export interface FcmNotificationResult {
  sent: boolean;
  detail: string;
}

interface FirebaseAdminConfig {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

interface FirebaseServiceAccountEnv {
  private_key?: string;
}

export function normalizeFirebasePrivateKey(value: string | undefined): string | undefined {
  const trimmedValue = value?.trim();

  if (!trimmedValue) {
    return undefined;
  }

  const jsonPrivateKey = parseJsonPrivateKey(trimmedValue);
  const privateKey = jsonPrivateKey ?? trimmedValue;

  return stripWrappingQuotes(privateKey).replace(/\\r\\n/g, "\n").replace(/\\n/g, "\n");
}

function parseJsonPrivateKey(value: string): string | undefined {
  if (!value.startsWith("{")) {
    return undefined;
  }

  try {
    const serviceAccount = JSON.parse(value) as FirebaseServiceAccountEnv;
    return serviceAccount.private_key;
  } catch {
    return undefined;
  }
}

function stripWrappingQuotes(value: string): string {
  const trimmedValue = value.trim();
  const firstCharacter = trimmedValue.at(0);
  const lastCharacter = trimmedValue.at(-1);

  if ((firstCharacter === "\"" && lastCharacter === "\"") || (firstCharacter === "'" && lastCharacter === "'")) {
    return trimmedValue.slice(1, -1);
  }

  return trimmedValue;
}

function getFirebaseAdminConfig(): FirebaseAdminConfig | null {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey =
    normalizeFirebasePrivateKey(process.env.FIREBASE_PRIVATE_KEY) ??
    normalizeFirebasePrivateKey(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  return {
    projectId,
    clientEmail,
    privateKey
  };
}

function ensureFirebaseAdminApp(): boolean {
  if (getApps().length > 0) {
    return true;
  }

  const config = getFirebaseAdminConfig();

  if (!config) {
    return false;
  }

  try {
    initializeApp({
      credential: cert(config)
    });
  } catch {
    return false;
  }

  return true;
}

export async function sendFcmAttireNotification(token: string | undefined, message: string): Promise<FcmNotificationResult> {
  if (!token?.trim()) {
    return {
      sent: false,
      detail: "Browser notifications are not enabled."
    };
  }

  if (!ensureFirebaseAdminApp()) {
    return {
      sent: false,
      detail: "FCM preview generated. Check Firebase admin env vars to send browser notifications."
    };
  }

  await getMessaging().send({
    token,
    notification: {
      title: "Today's outfit recommendation",
      body: message
    },
    webpush: {
      notification: {
        icon: "/icon-192.png"
      }
    },
    data: {
      type: "ATTIRE_ALERT"
    }
  });

  return {
    sent: true,
    detail: "Browser notification sent."
  };
}
