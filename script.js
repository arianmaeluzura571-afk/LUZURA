
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

/* =================================
   FIREBASE CONFIGURATION
================================= */

const firebaseConfig = {
  apiKey: "AIzaSyBUGzX_Zqu11d2XwITCEIKwNTQkt75Gv5I",
  authDomain: "luzura-e9156.firebaseapp.com",
  projectId: "luzura-e9156",
  storageBucket: "luzura-e9156.firebasestorage.app",
  messagingSenderId: "245406054677",
  appId: "1:245406054677:web:94b64739c2a26cbf9f111c",
  measurementId: "G-9MJBYTY1Q9"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

/* =================================
   GOOGLE AUTHENTICATION
================================= */

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

/* =================================
   REDIRECT DESTINATION
================================= */

const REDIRECT_URL =
  "https://sites.google.com/view/arian-mae-l-luzura/home";

/* =================================
   HTML ELEMENTS
================================= */

const authForm = document.getElementById("authForm");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");

const nameGroup = document.getElementById("nameGroup");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");

const formTitle = document.getElementById("formTitle");
const formDescription = document.getElementById("formDescription");
const eyebrow = document.getElementById("eyebrow");

const switchMode = document.getElementById("switchMode");
const switchLabel = document.getElementById("switchLabel");

const statusBox = document.getElementById("status");

const togglePassword = document.getElementById("togglePassword");

/* =================================
   AUTHENTICATION STATE
================================= */

let isSignup = true;
let isProcessing = false;

/* =================================
   STATUS MESSAGE
================================= */

function showStatus(message, type = "error") {
  statusBox.textContent = message;
  statusBox.className = `status show ${type}`;
}

function clearStatus() {
  statusBox.textContent = "";
  statusBox.className = "status";
}

/* =================================
   LOADING ANIMATION
================================= */

function setLoading(loading, text = "") {
  isProcessing = loading;

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  submitBtn.textContent = loading
    ? text
    : isSignup
      ? "CREATE ACCOUNT"
      : "LOG IN";

  const googleLabel = document.getElementById("googleLabel");

  if (googleLabel) {
    googleLabel.textContent = loading
      ? "PLEASE WAIT..."
      : "CONTINUE WITH GOOGLE";
  } else {
    googleBtn.textContent = loading
      ? "PLEASE WAIT..."
      : "CONTINUE WITH GOOGLE";
  }
}

/* =================================
   REDIRECT FUNCTION
================================= */

function redirectUser() {
  window.location.replace(REDIRECT_URL);
}

/* =================================
   SWITCH LOGIN / SIGNUP
================================= */

switchMode.addEventListener("click", () => {
  if (isProcessing) return;

  isSignup = !isSignup;

  clearStatus();

  if (isSignup) {

    eyebrow.textContent = "WELCOME TO LUZURA";

    formTitle.textContent = "Create an Account.";

    formDescription.textContent =
      "Become part of a world where every detail has meaning.";

    nameGroup.classList.remove("hidden");
    fullName.required = true;

    password.autocomplete = "new-password";

    submitBtn.textContent = "CREATE ACCOUNT";

    switchLabel.textContent =
      "Already have an account?";

    switchMode.textContent = "LOG IN";

  } else {

    eyebrow.textContent = "WELCOME BACK";

    formTitle.textContent = "Welcome Back.";

    formDescription.textContent =
      "Your journey with timeless elegance continues here.";

    nameGroup.classList.add("hidden");
    fullName.required = false;

    password.autocomplete = "current-password";

    submitBtn.textContent = "LOG IN";

    switchLabel.textContent =
      "New to LUZURA?";

    switchMode.textContent = "CREATE ACCOUNT";
  }
});

/* =================================
   SHOW / HIDE PASSWORD
================================= */

togglePassword.addEventListener("click", () => {

  const visible = password.type === "text";

  password.type = visible ? "password" : "text";

  togglePassword.textContent =
    visible ? "SHOW" : "HIDE";

});

/* =================================
   FIREBASE ERROR HANDLING
================================= */

function getErrorMessage(error) {

  switch (error.code) {

    case "auth/email-already-in-use":
      return "This email already has an account. Please log in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must contain at least 6 characters.";

    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup.";

    case "auth/unauthorized-domain":
      return "Your website domain is not authorized in Firebase.";

    case "auth/network-request-failed":
      return "Network error. Please check your connection.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    case "auth/operation-not-allowed":
      return "This authentication method is not enabled.";

    default:
      console.error("Firebase error:", error);

      return "Something went wrong. Please try again.";
  }
}

/* =================================
   EMAIL / PASSWORD SIGNUP & LOGIN
================================= */

authForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (isProcessing) return;

  clearStatus();

  const userEmail = email.value.trim();
  const userPassword = password.value;
  const userName = fullName.value.trim();

  if (!userEmail || !userPassword) {
    showStatus("Please complete all required fields.");
    return;
  }

  if (isSignup && !userName) {
    showStatus("Please enter your full name.");
    return;
  }

  if (userPassword.length < 6) {
    showStatus("Password must contain at least 6 characters.");
    return;
  }

  setLoading(
    true,
    isSignup
      ? "CREATING YOUR ACCOUNT..."
      : "LOGGING YOU IN..."
  );

  try {

    if (isSignup) {

      const result =
        await createUserWithEmailAndPassword(
          auth,
          userEmail,
          userPassword
        );

      await updateProfile(result.user, {
        displayName: userName
      });

      showStatus(
        "Your LUZURA account has been created. Redirecting...",
        "success"
      );

    } else {

      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      showStatus(
        "Login successful. Welcome back!",
        "success"
      );

    }

    redirectUser();

  } catch (error) {

    console.error(error);

    showStatus(getErrorMessage(error));

    setLoading(false);

  }

});

/* =================================
   GOOGLE SIGN-IN
================================= */

googleBtn.addEventListener("click", async () => {

  if (isProcessing) return;

  clearStatus();

  setLoading(true);

  try {

    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    showStatus(
      `Welcome to LUZURA, ${result.user.displayName || "member"}!`,
      "success"
    );

    redirectUser();

  } catch (error) {

    console.error("Google authentication error:", error);

    showStatus(getErrorMessage(error));

    setLoading(false);

  }

});

/* =================================
   EXISTING USER SESSION
================================= */

onAuthStateChanged(auth, (user) => {

  if (user && !isProcessing) {
    redirectUser();
  }

});

