import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  CircuitBoard,
  Eye,
  FileText,
  Home,
  Lock,
  Play,
  ShieldCheck,
  Siren,
  X,
} from "lucide-react";
import { CursorTrail } from "./components/CursorTrail";
import { ThreeBackdrop } from "./components/ThreeBackdrop";
import {
  isFirebaseConfigured,
  ownerEmail,
  signInWithGoogle,
  signOutOwner,
} from "./firebase";

const ownerDisplayEmail = "Mr.jwswain@gmail.com";
const passcode = "333";

const legalPages = {
  privacy: {
    title: "Privacy Policy",
    summary: "3kVIP collects only the browser data needed to run the access screen.",
    body: [
      "The public decoy form is processed in the browser and is not submitted to a server by this app.",
      "If Firebase Google sign-in is configured, Google and Firebase process sign-in details according to their own policies. 3kVIP uses the returned email address only to check owner access.",
      "Do not enter sensitive personal information into the public decoy screen. It is intentionally not an account login.",
    ],
  },
  terms: {
    title: "Terms of Service",
    summary: "Use of 3kVIP is limited to authorized access testing and owner entry.",
    body: [
      "Unauthorized access attempts are not permitted. The public screen is a decoy and does not create an account, session, or entitlement.",
      "The owner gateway is intended for the approved owner email or local passcode access only.",
      "The site is provided as a private access interface and may change without notice.",
    ],
  },
  disclaimer: {
    title: "Disclaimer",
    summary: "3kVIP is an access interface, not a public credential service.",
    body: [
      "The fake login is intentionally non-functional and always routes to the decoy result.",
      "Frontend checks improve user experience but are not a substitute for server-side authorization in production systems.",
      "Firebase rules, domain restrictions, and backend controls should enforce any production-only access boundary.",
    ],
  },
  refund: {
    title: "Refund Policy",
    summary: "3kVIP does not sell products or accept payments on this site.",
    body: [
      "There are no checkout flows, subscriptions, purchases, paid accounts, or payment links in this app.",
      "If payment functionality is added later, the policy must be updated before launch and the payment provider must be verified.",
    ],
  },
  cookies: {
    title: "Cookie Policy",
    summary: "3kVIP uses local browser storage for the intro state and may use Firebase cookies when configured.",
    body: [
      "The app stores whether the opening sequence has already been seen so returning visitors can skip it.",
      "Firebase or Google sign-in may set authentication cookies or local storage entries when Google login is configured and used.",
      "Clearing browser data resets local preferences and sign-in state.",
    ],
  },
  accessibility: {
    title: "Accessibility Statement",
    summary: "3kVIP is built for keyboard, touch, pointer, and reduced-motion access.",
    body: [
      "Interactive controls use visible labels or accessible names, and modal states are exposed with dialog semantics.",
      "Reduced-motion preferences are honored by minimizing animations where supported by the browser.",
      "Accessibility issues can be corrected in the codebase before deployment because the app is fully source-controlled.",
    ],
  },
} as const;

type LegalKey = keyof typeof legalPages;
type Page = "home" | LegalKey;

const legalLinks = Object.entries(legalPages) as [LegalKey, (typeof legalPages)[LegalKey]][];

function clampDigit(value: number) {
  return (value + 10) % 10;
}

function pageFromPath(pathname: string): Page {
  const slug = pathname.replace(/^\/+/, "") as LegalKey;
  return slug in legalPages ? slug : "home";
}

export default function App() {
  const [page, setPage] = useState<Page>(() => pageFromPath(window.location.pathname));
  const [menuOpen, setMenuOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(() => localStorage.getItem("3kvip:intro-seen") !== "true");
  const [decoyName, setDecoyName] = useState("");
  const [decoyCode, setDecoyCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(20);
  const [countdownActive, setCountdownActive] = useState(false);
  const [rickrolled, setRickrolled] = useState(false);
  const [jCount, setJCount] = useState(0);
  const [ownerOpen, setOwnerOpen] = useState(false);
  const [digits, setDigits] = useState([0, 0, 0]);
  const [ownerUnlocked, setOwnerUnlocked] = useState(false);
  const [authError, setAuthError] = useState("");

  const enteredPasscode = useMemo(() => digits.join(""), [digits]);

  useEffect(() => {
    const onPopState = () => setPage(pageFromPath(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "j") return;

      setJCount((current) => {
        const next = current + 1;
        if (next >= 5) {
          setOwnerOpen(true);
          return 0;
        }
        return next;
      });
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (jCount === 0) return;
    const timeout = window.setTimeout(() => setJCount(0), 2400);
    return () => window.clearTimeout(timeout);
  }, [jCount]);

  useEffect(() => {
    if (!countdownActive || rickrolled) return;
    if (secondsLeft <= 0) {
      setRickrolled(true);
      return;
    }

    const interval = window.setInterval(() => {
      setSecondsLeft((current) => current - 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [countdownActive, rickrolled, secondsLeft]);

  useEffect(() => {
    if (enteredPasscode === passcode) {
      setOwnerUnlocked(true);
      setAuthError("");
    }
  }, [enteredPasscode]);

  const navigate = (nextPage: Page) => {
    const path = nextPage === "home" ? "/" : `/${nextPage}`;
    window.history.pushState({}, "", path);
    setPage(nextPage);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const skipIntro = () => {
    localStorage.setItem("3kvip:intro-seen", "true");
    setShowIntro(false);
  };

  const startDecoyCountdown = () => {
    if (!countdownActive) {
      setSecondsLeft(20);
      setCountdownActive(true);
    }
  };

  const updateDigit = (index: number, direction: 1 | -1) => {
    setDigits((current) =>
      current.map((digit, digitIndex) =>
        digitIndex === index ? clampDigit(digit + direction) : digit,
      ),
    );
  };

  const handleGoogleSignIn = async () => {
    setAuthError("");
    try {
      const user = await signInWithGoogle();
      if (user.email?.toLowerCase() !== ownerEmail) {
        await signOutOwner();
        setAuthError("Google account denied. This console only opens for the owner email.");
        return;
      }
      setOwnerUnlocked(true);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Google sign-in failed.");
    }
  };

  const handleFakeSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startDecoyCountdown();
    setRickrolled(true);
  };

  return (
    <main className="app-shell">
      <ThreeBackdrop />
      <CursorTrail />

      {showIntro && (
        <button className="intro-sequence" type="button" onClick={skipIntro}>
          <span className="intro-mark">3k</span>
          <span>VIP perimeter loading</span>
          <small>Tap anywhere to continue</small>
        </button>
      )}

      <header className="site-header">
        <button className="brand-lockup" type="button" onClick={() => navigate("home")}>
          <span className="brand-glyph">
            <CircuitBoard size={20} />
          </span>
          <span>3kVIP</span>
        </button>

        <nav className={menuOpen ? "site-nav open" : "site-nav"} aria-label="Primary navigation">
          <button
            className={page === "home" ? "nav-link active" : "nav-link"}
            type="button"
            onClick={() => navigate("home")}
          >
            <Home size={16} />
            Home
          </button>
          {legalLinks.map(([slug, item]) => (
            <button
              className={page === slug ? "nav-link active" : "nav-link"}
              key={slug}
              type="button"
              onClick={() => navigate(slug)}
            >
              <FileText size={16} />
              {item.title.replace(" Policy", "").replace(" Statement", "")}
            </button>
          ))}
        </nav>

        <button
          className={menuOpen ? "menu-orb open" : "menu-orb"}
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <CircuitBoard size={20} />}
        </button>
      </header>

      {page === "home" ? (
        <HomeScreen
          countdownActive={countdownActive}
          decoyCode={decoyCode}
          decoyName={decoyName}
          handleFakeSubmit={handleFakeSubmit}
          jCount={jCount}
          ownerUnlocked={ownerUnlocked}
          secondsLeft={secondsLeft}
          setDecoyCode={setDecoyCode}
          setDecoyName={setDecoyName}
          startDecoyCountdown={startDecoyCountdown}
        />
      ) : (
        <LegalScreen page={page} />
      )}

      <footer className="site-footer">
        <span>3kVIP private access interface</span>
        <span>Public login is intentionally non-functional.</span>
      </footer>

      {ownerOpen && (
        <section className="modal-scrim" aria-label="Owner login" role="dialog" aria-modal="true">
          <div className="owner-modal">
            <button
              className="close-button"
              type="button"
              onClick={() => setOwnerOpen(false)}
              aria-label="Close owner login"
            >
              <X size={17} />
            </button>

            <div className="panel-header">
              <span className="panel-icon secure">
                <Lock size={18} />
              </span>
              <div>
                <h2>Owner gateway</h2>
                <p>Google owner auth or the rolling passcode opens the vault.</p>
              </div>
            </div>

            <button
              className="google-button"
              type="button"
              onClick={handleGoogleSignIn}
              disabled={!isFirebaseConfigured || ownerUnlocked}
            >
              <ShieldCheck size={18} />
              Sign in with Google as {ownerDisplayEmail}
            </button>

            {!isFirebaseConfigured && (
              <p className="config-note">
                Firebase env variables are required before Google sign-in can run on a deployed
                site.
              </p>
            )}

            <div className="combination-lock" aria-label="Passcode combination lock">
              {digits.map((digit, index) => (
                <div
                  className="digit-wheel"
                  key={index}
                  onWheel={(event) => {
                    event.preventDefault();
                    updateDigit(index, event.deltaY > 0 ? 1 : -1);
                  }}
                >
                  <button type="button" onClick={() => updateDigit(index, -1)} aria-label="Digit up">
                    <ArrowUp size={18} />
                  </button>
                  <span>{digit}</span>
                  <button
                    type="button"
                    onClick={() => updateDigit(index, 1)}
                    aria-label="Digit down"
                  >
                    <ArrowDown size={18} />
                  </button>
                </div>
              ))}
            </div>

            <div className={ownerUnlocked ? "unlock-status open" : "unlock-status"}>
              <Eye size={18} />
              {ownerUnlocked
                ? "Vault unlocked for this browser session."
                : "Set the lock to 333 or use the approved Google account."}
            </div>

            {authError && <p className="error-message">{authError}</p>}
          </div>
        </section>
      )}

      {rickrolled && (
        <section className="rickroll-overlay" role="dialog" aria-modal="true" aria-label="Decoy result">
          <div className="rickroll-frame">
            <button
              className="close-button"
              type="button"
              onClick={() => setRickrolled(false)}
              aria-label="Close decoy result"
            >
              <X size={17} />
            </button>
            <h2>Wrong entrance.</h2>
            <p>The public screen never unlocks 3kVIP.</p>
            <iframe
              title="Rick Astley result"
              src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&playsinline=1"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>
      )}
    </main>
  );
}

function HomeScreen({
  countdownActive,
  decoyCode,
  decoyName,
  handleFakeSubmit,
  jCount,
  ownerUnlocked,
  secondsLeft,
  setDecoyCode,
  setDecoyName,
  startDecoyCountdown,
}: {
  countdownActive: boolean;
  decoyCode: string;
  decoyName: string;
  handleFakeSubmit: (event: FormEvent<HTMLFormElement>) => void;
  jCount: number;
  ownerUnlocked: boolean;
  secondsLeft: number;
  setDecoyCode: (value: string) => void;
  setDecoyName: (value: string) => void;
  startDecoyCountdown: () => void;
}) {
  return (
    <section className="hero-grid" aria-label="3kVIP access">
      <div className="brand-panel">
        <h1>3kVIP</h1>
        <p className="hero-copy">
          A private owner access interface wrapped in a public decoy gate. The visible form is not
          the real entrance.
        </p>

        <div className="signal-grid" aria-label="Perimeter status">
          <div>
            <span className="signal-value">{countdownActive ? secondsLeft : 20}s</span>
            <span className="signal-label">decoy timer</span>
          </div>
          <div>
            <span className="signal-value">{jCount}/5</span>
            <span className="signal-label">silent key sequence</span>
          </div>
          <div>
            <span className="signal-value">{ownerUnlocked ? "open" : "sealed"}</span>
            <span className="signal-label">owner vault</span>
          </div>
        </div>
      </div>

      <form className="decoy-login" onSubmit={handleFakeSubmit}>
        <div className="panel-header">
          <span className="panel-icon">
            <Siren size={18} />
          </span>
          <div>
            <h2>Public login</h2>
            <p>This entrance always fails.</p>
          </div>
        </div>

        <label>
          Display name
          <input
            value={decoyName}
            onChange={(event) => {
              setDecoyName(event.target.value);
              if (event.target.value) startDecoyCountdown();
            }}
            autoComplete="off"
            placeholder="Type anything"
          />
        </label>

        <label>
          Access code
          <input
            value={decoyCode}
            onChange={(event) => {
              setDecoyCode(event.target.value);
              if (event.target.value) startDecoyCountdown();
            }}
            autoComplete="off"
            placeholder="This door is fake"
          />
        </label>

        <div className="countdown-card" role="status" aria-live="polite">
          <span>{countdownActive ? `${secondsLeft}s` : "20s"}</span>
          <p>You have less than 20 seconds to input the correct code, or you get Rick Astley.</p>
        </div>

        <button className="primary-action" type="submit">
          <Play size={18} />
          Attempt entry
        </button>
      </form>
    </section>
  );
}

function LegalScreen({ page }: { page: LegalKey }) {
  const content = legalPages[page];

  return (
    <section className="legal-page" aria-labelledby="legal-title">
      <div className="legal-shell">
        <p className="legal-label">3kVIP legal</p>
        <h1 id="legal-title">{content.title}</h1>
        <p className="legal-summary">{content.summary}</p>
        <div className="legal-list">
          {content.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
