const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
};

export const ownerEmail = "mr.jwswain@gmail.com";

export const isFirebaseConfigured = Object.values(firebaseConfig).every(Boolean);

type FirebaseAuthModule = typeof import("firebase/auth");
type FirebaseAppModule = typeof import("firebase/app");

let firebaseModules: Promise<{
  app: FirebaseAppModule;
  auth: FirebaseAuthModule;
}> | null = null;

function loadFirebaseModules() {
  firebaseModules ??= Promise.all([import("firebase/app"), import("firebase/auth")]).then(
    ([app, auth]) => ({ app, auth }),
  );

  return firebaseModules;
}

export async function signInWithGoogle() {
  if (!isFirebaseConfigured) {
    throw new Error("Firebase is not configured for this deployment.");
  }

  const { app, auth } = await loadFirebaseModules();
  const firebaseApp = app.getApps()[0] ?? app.initializeApp(firebaseConfig);
  const firebaseAuth = auth.getAuth(firebaseApp);
  const googleProvider = new auth.GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });

  const result = await auth.signInWithPopup(firebaseAuth, googleProvider);
  return result.user;
}

export async function signOutOwner(): Promise<void> {
  if (!isFirebaseConfigured) return;

  const { app, auth } = await loadFirebaseModules();
  const firebaseApp = app.getApps()[0] ?? app.initializeApp(firebaseConfig);
  const firebaseAuth = auth.getAuth(firebaseApp);
  if (firebaseAuth.currentUser) {
    await auth.signOut(firebaseAuth);
  }
}
