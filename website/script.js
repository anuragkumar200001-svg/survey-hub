import { db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// HTML elements
const form = document.getElementById("survey-form");
const progressFill = document.getElementById("progress-fill");
const progressText = document.getElementById("progress-text");
const successMessage = document.getElementById("success-message");

const questions = [
    "age",
    "technology",
    "internet",
    "experience"
];

// Update survey progress
function updateProgress() {
    let completed = 0;

    questions.forEach(function(question) {
        const selected = document.querySelector(
            `input[name="${question}"]:checked`
        );

        if (selected) {
            completed++;
        }
    });

    const percentage = Math.round(
        (completed / questions.length) * 100
    );

    progressFill.style.width = percentage + "%";
    progressText.textContent = percentage + "% Completed";
}

// Listen for answer selections
document.querySelectorAll('input[type="radio"]').forEach(function(input) {
    input.addEventListener("change", updateProgress);
});

// Submit survey to Firebase
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const responses = {};

    // Collect required answers
    for (const question of questions) {
        const selected = document.querySelector(
            `input[name="${question}"]:checked`
        );

        if (!selected) {
            alert("Please answer all required questions.");
            return;
        }

        responses[question] = selected.value;
    }

    // Collect optional suggestion
    responses.suggestion =
        document.getElementById("suggestion").value.trim();

    try {
        const submitButton = form.querySelector(
            'button[type="submit"]'
        );

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        // Save response to Firestore
        await addDoc(collection(db, "surveyResponses"), {
            ...responses,
            submittedAt: serverTimestamp()
        });

        // Show success message
        form.style.display = "none";
        successMessage.style.display = "block";

    } catch (error) {
        console.error("Firebase Error:", error);

        alert(
            "Unable to submit your survey. Please try again."
        );

        const submitButton = form.querySelector(
            'button[type="submit"]'
        );

        submitButton.disabled = false;
        submitButton.textContent = "Submit Survey →";
    }
});

// Reset survey
window.resetSurvey = function() {
    form.reset();

    form.style.display = "block";
    successMessage.style.display = "none";

    const submitButton = form.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = false;
    submitButton.textContent = "Submit Survey →";

    updateProgress();
};