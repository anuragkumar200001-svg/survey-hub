import { auth } from "./firebase.js";

import {
    signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const loginForm = document.getElementById("login-form");
const errorMessage = document.getElementById("error-message");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        await signInWithEmailAndPassword(auth, email, password);

        if (auth.currentUser.uid !== "CBvzKhRyOhQn7sPvdF9UCZbjWI43") {
            await auth.signOut();
            throw new Error("Unauthorized admin account.");
        }

        window.location.href = "dashboard.html";

    } catch (error) {
        errorMessage.textContent = error.message;
    }
});