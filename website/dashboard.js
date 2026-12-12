import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import Chart from "https://cdn.jsdelivr.net/npm/chart.js@4.4.7/auto/+esm";

const ADMIN_UID = "CBvzKhRyOhQn7sPvdF9UCZbjWI43";

const totalResponses = document.getElementById("total-responses");
const responsesTable = document.getElementById("responses-table");
const logoutButton = document.getElementById("logout-btn");
const exportButton = document.getElementById("export-csv");

let allResponses = [];
let charts = [];

onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "admin.html";
        return;
    }

    if (user.uid !== ADMIN_UID) {
        await signOut(auth);
        window.location.href = "admin.html";
        return;
    }

    try {
        const snapshot = await getDocs(
            collection(db, "surveyResponses")
        );

        allResponses = snapshot.docs.map(doc => doc.data());

        totalResponses.textContent = allResponses.length;

        displayResponses(allResponses);
        createAnalytics(allResponses);

    } catch (error) {
        console.error("Dashboard Error:", error);
        totalResponses.textContent = "Error";
        responsesTable.innerHTML =
            '<tr><td colspan="6">Unable to load responses.</td></tr>';
    }
});

// Display survey responses
function displayResponses(responses) {

    responsesTable.innerHTML = "";

    if (responses.length === 0) {
        responsesTable.innerHTML =
            '<tr><td colspan="6">No responses found.</td></tr>';
        return;
    }

    responses.forEach(data => {

        const row = document.createElement("tr");

        const date = data.submittedAt?.toDate
            ? data.submittedAt.toDate().toLocaleString()
            : "N/A";

        const values = [
            data.age,
            data.technology,
            data.internet,
            data.experience,
            data.suggestion,
            date
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);
        });

        responsesTable.appendChild(row);
    });
}

// Count answers for charts
function countAnswers(responses, field) {

    const counts = {};

    responses.forEach(response => {
        const answer = response[field] || "Not specified";

        counts[answer] = (counts[answer] || 0) + 1;
    });

    return counts;
}

// Create Analytics Charts
function createAnalytics(responses) {

    charts.forEach(chart => chart.destroy());
    charts = [];

    const chartSettings = [
        {
            id: "ageChart",
            field: "age",
            type: "doughnut",
            title: "Age Distribution"
        },
        {
            id: "technologyChart",
            field: "technology",
            type: "bar",
            title: "Technology Preferences"
        },
        {
            id: "internetChart",
            field: "internet",
            type: "pie",
            title: "Internet Usage"
        }
    ];

    chartSettings.forEach(setting => {

        const canvas = document.getElementById(setting.id);
        const counts = countAnswers(responses, setting.field);

        const chart = new Chart(canvas, {
            type: setting.type,
            data: {
                labels: Object.keys(counts),
                datasets: [{
                    label: "Responses",
                    data: Object.values(counts),
                    backgroundColor: [
                        "#2563eb",
                        "#16a34a",
                        "#f59e0b",
                        "#9333ea",
                        "#ef4444",
                        "#0891b2"
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: setting.type !== "bar",
                        position: "bottom"
                    }
                },
                scales: setting.type === "bar" ? {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                } : {}
            }
        });

        charts.push(chart);
    });
}

// Export CSV
exportButton.addEventListener("click", () => {

    if (allResponses.length === 0) {
        alert("No responses available to export.");
        return;
    }

    const headers = [
        "Age",
        "Technology",
        "Internet",
        "Experience",
        "Suggestion",
        "Date"
    ];

    const rows = allResponses.map(data => {

        const date = data.submittedAt?.toDate
            ? data.submittedAt.toDate().toLocaleString()
            : "N/A";

        return [
            data.age,
            data.technology,
            data.internet,
            data.experience,
            data.suggestion,
            date
        ];
    });

    const escapeCSV = value =>
        '"' + String(value ?? "").replace(/"/g, '""') + '"';

    const csvContent = [
        headers,
        ...rows
    ].map(row => row.map(escapeCSV).join(",")).join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "SurveyHub_Responses.csv";
    link.click();

    URL.revokeObjectURL(url);
});

// Logout
logoutButton.addEventListener("click", async () => {

    try {
        await signOut(auth);
        window.location.href = "admin.html";

    } catch (error) {
        console.error("Logout Error:", error);
        alert("Unable to logout.");
    }
});