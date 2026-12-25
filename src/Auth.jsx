
import { useState } from "react";
import {
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  linkWithCredential,
  signOut
} from "firebase/auth";

import { auth } from "./firebase";

export default function Auth({ onLogin }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [pendingFacebookCredential, setPendingFacebookCredential] =
    useState(null);

  async function login(providerName) {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (providerName === "facebook") {
        const provider = new FacebookAuthProvider();

        const result = await signInWithPopup(auth, provider);
        onLogin?.(result.user);
        return;
      }

      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: "select_account"
      });

      const result = await signInWithPopup(auth, provider);

      if (pendingFacebookCredential) {
        const googleEmail = result.user.email?.toLowerCase();
        const facebookEmail =
          pendingFacebookCredential.email?.toLowerCase();

        if (googleEmail !== facebookEmail) {
          await signOut(auth);
          setError(
            "Please select the same Google email used by your Facebook account."
          );
          return;
        }

        const linkedUser = await linkWithCredential(
          result.user,
          pendingFacebookCredential.credential
        );

        setPendingFacebookCredential(null);
        setMessage("Google and Facebook accounts linked successfully!");

        onLogin?.(linkedUser.user);
        return;
      }

      onLogin?.(result.user);

    } catch (err) {
      console.error("Authentication error:", err);

      if (
        err.code === "auth/account-exists-with-different-credential" &&
        providerName === "facebook"
      ) {
        const credential =
          FacebookAuthProvider.credentialFromError(err);

        if (credential) {
          setPendingFacebookCredential({
            credential,
            email: err.customData?.email || ""
          });

          setMessage(
            "This email already uses Google. Now click Continue with Google and select the same email to link your accounts."
          );
        } else {
          setError("Could not retrieve Facebook login credentials.");
        }
      } else if (
        err.code === "auth/credential-already-in-use"
      ) {
        setError(
          "This Facebook account is already linked to another account."
        );
      } else {
        setError(err.message || "Login failed. Please try again.");
      }

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="social-login">

      <button
        type="button"
        disabled={loading}
        onClick={() => login("google")}
      >
        🌐 Continue with Google
      </button>

      <button
        type="button"
        disabled={loading}
        onClick={() => login("facebook")}
      >
        🔵 Continue with Facebook
      </button>

      {loading && <p>Connecting your account...</p>}

      {message && (
        <p className="auth-success">{message}</p>
      )}

      {error && (
        <p className="auth-error">{error}</p>
      )}

    </div>
  );
}
