import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Eye, Lock, Play, ShieldCheck, Siren } from "lucide-react";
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

function clampDigit(value: number) {
  return (value + 10) % 10;
}

export default function App() {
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

  const handleFakeSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startDecoyCountdown();
    setRickrolled(true);
  };

  return (
    <main className="app-shell">
      <ThreeBackdrop />
      <CursorTrail />

      <section className="hero-grid" aria-label="3kVIP access">
        <div className="status-rail">
          <span>3kVIP</span>
          <span>Decoy perimeter active</span>
          <span>Owner gateway sealed</span>
        </div>

        <div className="brand-panel">
          <p className="eyebrow">Private access perimeter</p>
          <h1>3kVIP</h1>
          <p className="hero-copy">
            The public login is a trap screen. Any typed entry starts a timed challenge, and the
            fake door never accepts credentials.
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
            <p>
              You have less than 20 seconds to input the correct code, or you get Rick Astley.
            </p>
          </div>

          <button className="primary-action" type="submit">
            <Play size={18} />
            Attempt entry
          </button>
        </form>
      </section>

      {ownerOpen && (
        <section className="modal-scrim" aria-label="Owner login" role="dialog" aria-modal="true">
          <div className="owner-modal">
            <button
              className="close-button"
              type="button"
              onClick={() => setOwnerOpen(false)}
              aria-label="Close owner login"
            >
              x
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
                ? "Vault unlocked. Owner route is authenticated locally."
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
              x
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
