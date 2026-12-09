"use client";

export type AuthSession = {
  name: string;
  email: string;
  avatarUrl?: string;
  /** Diisi hanya untuk akun penjual, terhubung ke data seller. */
  sellerId?: string;
  /** "admin" membuka konsol pengelola; tanpa nilai berarti pengguna biasa. */
  role?: "admin";
};

export type ViewerRole = "buyer" | "seller";

type StoredAccount = AuthSession & {
  password: string;
};

const ACCOUNTS_KEY = "sirkula-accounts-v1";
const SESSION_KEY = "sirkula-session-v1";

export const DEMO_EMAIL = "demo@sirkula.id";
export const DEMO_PASSWORD = "sirkula123";
export const DEMO_SELLER_EMAIL = "penjual@sirkula.id";
export const DEMO_SELLER_PASSWORD = "sirkula123";
export const DEMO_ADMIN_EMAIL = "admin@sirkula.id";
export const DEMO_ADMIN_PASSWORD = "sirkula123";

const DEMO_ACCOUNT: StoredAccount = {
  name: "Raka Pratama",
  email: DEMO_EMAIL,
  password: DEMO_PASSWORD,
};

const DEMO_SELLER_ACCOUNT: StoredAccount = {
  name: "Nadia Prameswari",
  email: DEMO_SELLER_EMAIL,
  password: DEMO_SELLER_PASSWORD,
  sellerId: "nadia",
};

const DEMO_ADMIN_ACCOUNT: StoredAccount = {
  name: "Citra Halim",
  email: DEMO_ADMIN_EMAIL,
  password: DEMO_ADMIN_PASSWORD,
  role: "admin",
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function isAccount(value: unknown): value is StoredAccount {
  if (!value || typeof value !== "object") return false;
  const account = value as Record<string, unknown>;
  return (
    typeof account.name === "string" &&
    typeof account.email === "string" &&
    typeof account.password === "string" &&
    (account.avatarUrl === undefined || typeof account.avatarUrl === "string") &&
    (account.sellerId === undefined || typeof account.sellerId === "string") &&
    (account.role === undefined || account.role === "admin")
  );
}

function writeAccounts(accounts: StoredAccount[]) {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    /* localStorage bisa diblokir di mode privat; demo tetap jalan per sesi. */
  }
}

function readAccounts(): StoredAccount[] {
  if (typeof window === "undefined") return [DEMO_ACCOUNT];
  let accounts: StoredAccount[] = [];
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) accounts = parsed.filter(isAccount);
    }
  } catch {
    accounts = [];
  }
  const demoAccountIndex = accounts.findIndex(
    (account) => normalizeEmail(account.email) === DEMO_EMAIL,
  );
  if (demoAccountIndex < 0) {
    accounts = [...accounts, DEMO_ACCOUNT];
    writeAccounts(accounts);
  } else if (accounts[demoAccountIndex].role === "admin") {
    // The general demo account is a regular user; keep the admin demo separate.
    accounts = accounts.map((account) => {
      if (normalizeEmail(account.email) !== DEMO_EMAIL) return account;
      return {
        name: account.name,
        email: account.email,
        password: account.password,
        ...(account.sellerId ? { sellerId: account.sellerId } : {}),
      };
    });
    writeAccounts(accounts);
  }
  if (!accounts.some((account) => normalizeEmail(account.email) === DEMO_SELLER_EMAIL)) {
    accounts = [...accounts, DEMO_SELLER_ACCOUNT];
    writeAccounts(accounts);
  }
  const demoAdminIndex = accounts.findIndex(
    (account) => normalizeEmail(account.email) === DEMO_ADMIN_EMAIL,
  );
  if (demoAdminIndex < 0) {
    accounts = [...accounts, DEMO_ADMIN_ACCOUNT];
    writeAccounts(accounts);
  } else if (accounts[demoAdminIndex].role !== "admin") {
    accounts = accounts.map((account) =>
      normalizeEmail(account.email) === DEMO_ADMIN_EMAIL ? { ...account, role: "admin" } : account,
    );
    writeAccounts(accounts);
  }
  return accounts;
}

function writeSession(session: AuthSession) {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event("sirkula:session-updated"));
  } catch {
    /* abaikan */
  }
}

export type AuthResult =
  | { ok: true; session: AuthSession }
  | { ok: false; message: string };

export function signIn(email: string, password: string): AuthResult {
  const account = readAccounts().find(
    (item) => normalizeEmail(item.email) === normalizeEmail(email),
  );
  if (!account || account.password !== password) {
    return { ok: false, message: "Email atau kata sandi belum cocok. Coba lagi." };
  }
  const session: AuthSession = {
    name: account.name,
    email: account.email,
    ...(account.avatarUrl ? { avatarUrl: account.avatarUrl } : {}),
    ...(account.sellerId ? { sellerId: account.sellerId } : {}),
    ...(account.role ? { role: account.role } : {}),
  };
  writeSession(session);
  return { ok: true, session };
}

export function signUp(name: string, email: string, password: string): AuthResult {
  const cleanName = name.trim();
  const cleanEmail = email.trim();
  if (cleanName.length < 2) {
    return { ok: false, message: "Nama minimal 2 karakter." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, message: "Format email belum benar." };
  }
  if (password.length < 6) {
    return { ok: false, message: "Kata sandi minimal 6 karakter." };
  }
  const accounts = readAccounts();
  if (accounts.some((account) => normalizeEmail(account.email) === normalizeEmail(cleanEmail))) {
    return { ok: false, message: "Email ini sudah terdaftar. Masuk saja." };
  }
  const account: StoredAccount = { name: cleanName, email: cleanEmail, password };
  writeAccounts([...accounts, account]);
  const session: AuthSession = { name: account.name, email: account.email };
  writeSession(session);
  return { ok: true, session };
}

export function signOut() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event("sirkula:session-updated"));
  } catch {
    /* abaikan */
  }
}

export function getSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const session = parsed as Record<string, unknown>;
    if (typeof session.name !== "string" || typeof session.email !== "string") return null;
    return {
      name: session.name,
      email: session.email,
      ...(typeof session.avatarUrl === "string" ? { avatarUrl: session.avatarUrl } : {}),
      ...(typeof session.sellerId === "string" ? { sellerId: session.sellerId } : {}),
      ...(session.role === "admin" && normalizeEmail(session.email) !== DEMO_EMAIL
        ? { role: "admin" as const }
        : {}),
    };
  } catch {
    return null;
  }
}

export type AccountChangeResult = { ok: true } | { ok: false; message: string };

export function updateProfilePhoto(avatarUrl: string | null): AccountChangeResult {
  const session = getSession();
  if (!session) return { ok: false, message: "Masuk dulu untuk mengubah foto profil." };
  if (avatarUrl !== null && !avatarUrl.startsWith("data:image/")) {
    return { ok: false, message: "File foto tidak valid." };
  }

  const accounts = readAccounts();
  const accountIndex = accounts.findIndex(
    (account) => normalizeEmail(account.email) === normalizeEmail(session.email),
  );
  if (accountIndex < 0) return { ok: false, message: "Akun tidak ditemukan." };

  const account = accounts[accountIndex];
  if (avatarUrl) {
    accounts[accountIndex] = { ...account, avatarUrl };
  } else {
    const accountWithoutPhoto = { ...account };
    delete accountWithoutPhoto.avatarUrl;
    accounts[accountIndex] = accountWithoutPhoto;
  }
  writeAccounts(accounts);

  if (avatarUrl) {
    writeSession({ ...session, avatarUrl });
  } else {
    const sessionWithoutPhoto = { ...session };
    delete sessionWithoutPhoto.avatarUrl;
    writeSession(sessionWithoutPhoto);
  }
  return { ok: true };
}

export function changePassword(currentPassword: string, nextPassword: string): AccountChangeResult {
  const session = getSession();
  if (!session) return { ok: false, message: "Sesi masuk sudah berakhir. Masuk lagi dulu." };
  if (nextPassword.length < 8) return { ok: false, message: "Kata sandi baru minimal 8 karakter." };

  const accounts = readAccounts();
  const accountIndex = accounts.findIndex(
    (account) => normalizeEmail(account.email) === normalizeEmail(session.email),
  );
  if (accountIndex < 0 || accounts[accountIndex].password !== currentPassword) {
    return { ok: false, message: "Kata sandi saat ini belum cocok." };
  }
  if (currentPassword === nextPassword) {
    return { ok: false, message: "Gunakan kata sandi baru yang berbeda." };
  }

  accounts[accountIndex] = { ...accounts[accountIndex], password: nextPassword };
  writeAccounts(accounts);
  return { ok: true };
}

export function getViewerRole(): ViewerRole {
  return getSession()?.sellerId ? "seller" : "buyer";
}

export function isAdminSession(): boolean {
  return getSession()?.role === "admin";
}
