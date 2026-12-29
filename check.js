
let latestBrief = null;
function setActiveNav(activeId) {
    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });

    document.getElementById(activeId).classList.add("active");
}

function setExample(value) {
    document.getElementById("projectRequest").value = value;
    focusInput();
}

function focusInput() {
    setActiveNav("navNewBrief");
    document.getElementById("projectRequest").focus();
    document.getElementById("inputPanel").scrollIntoView({behavior:"smooth"});
}

function showDashboard() {
    setActiveNav("navDashboard");
    document.getElementById("history").classList.add("hidden");
    document.getElementById("result").classList.add("hidden");
    document.getElementById("inputPanel").classList.remove("hidden");

    document.getElementById("inputPanel").scrollIntoView({
        behavior: "smooth"
    });
}
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"&quot;",
        "'":"&#39;"
    })[char]);
}

function createList(items) {
    if (!items || items.length === 0) {
        return "<p>No items identified.</p>";
    }

    return "<ul>" + items.map(item =>
        "<li>" + escapeHTML(item) + "</li>"
    ).join("") + "</ul>";
}

async function generateBrief() {
    const request = document.getElementById("projectRequest").value.trim();
    const status = document.getElementById("status");
    const result = document.getElementById("result");
    const btn = document.getElementById("generateBtn");

    result.classList.add("hidden");

    if (!request) {
        status.textContent = "Please enter a project request first.";
        return;
    }

    btn.disabled = true;
    btn.textContent = "Generating...";
    status.textContent = "Analyzing your project request...";

    try {
        const response = await fetch("/api/generate-brief", {
            method: "POST",
            headers: {"Content-Type":"application/json"},
            body: JSON.stringify({project_request:request})
        });

        const data = await response.json();

        if (!response.ok || data.error) {
            throw new Error(data.error || "Unable to generate brief.");
        }

        latestBrief = data;
        updateReadinessDashboard(data);

        let history = JSON.parse(localStorage.getItem("briefready_history") || "[]");
        const newBriefId = Date.now();
        history.unshift({
            id: newBriefId,
            date: new Date().toLocaleString(),
            brief: data
        });

        localStorage.setItem("briefready_history", JSON.stringify(history));

        document.getElementById("resultContent").innerHTML = `
            <div class="result-card">
                <h3>01. Original Request</h3>
                <p>${escapeHTML(data.original_request)}</p>
            </div>

            <div class="result-card">
                <h3>02. Explicitly Provided Statements</h3>
                ${createList(data.confirmed_requirements)}
            </div>

            <div class="result-card">
                <h3>03. Unclear Requirements</h3>
                ${createList(data.unclear_requirements)}
            </div>

            <div class="result-card">
                <h3>04. Missing Details</h3>
                ${createList(data.missing_details)}
            </div>

            <div class="result-card">
                <h3>05. Priority Classification</h3>
                ${
                    (data.priority_classification || []).map(item => `
                        <p>
                            <strong>${escapeHTML(item.detail)}</strong>
                            — <span class="priority-${item.priority.toLowerCase()}">
                                ${escapeHTML(item.priority)} Priority
                            </span>
                        </p>
                    `).join("")
                    || "<p>No missing details to classify.</p>"
                }
            </div>

            <div class="result-card">
                <h3>06. Questions for Client</h3>
                ${createList(data.client_questions)}
            </div>

            <div class="result-card">
                   
                <h3>07. Suggested Deliverables</h3>
                ${createList(data.deliverables_checklist)}
            </div>

            <div class="result-card">
                <h3>08. Project Scope Analysis</h3>
                ${createList(data.project_scope || [])}
            </div>

            <div class="result-card">
                <h3>09. Risk Analysis</h3>

                ${
                    (data.risk_analysis || []).map(item => `
                        <div style="padding:14px; margin:12px 0; background:#fff7ed; border:1px solid #fed7aa; border-radius:8px;">
                            <p><strong>Risk:</strong> ${escapeHTML(item.risk)}</p>
                            <p><strong>Related Detail:</strong> ${escapeHTML(item.related_detail)}</p>
                            <p><strong>Priority:</strong> ${escapeHTML(item.priority)}</p>
                            <p><strong>Status:</strong> ${escapeHTML(item.status)}</p>
                        </div>
                    `).join("")
                    || "<p>No risk information available.</p>"
                }
            </div>

            <div class="result-card">
                <h3>10. Requirement Traceability</h3>

                ${
                    (data.requirement_traceability || []).map(item => `
                        <div style="padding:14px; margin:12px 0; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px;">
                            <p><strong>Requirement ID:</strong> ${escapeHTML(item.requirement_id)}</p>
                            <p><strong>Requirement:</strong> ${escapeHTML(item.requirement)}</p>
                            <p><strong>Source:</strong> ${escapeHTML(item.source)}</p>
                            <p><strong>Classification:</strong> ${escapeHTML(item.classification)}</p>
                            <p><strong>Verification Status:</strong> ${escapeHTML(item.verification_status)}</p>
                        </div>
                    `).join("")
                    || "<p>No traceability data available.</p>"
                }
            </div>
            <div class="result-card">
                <h3>11. Smart Client Questionnaire</h3>

                ${
                    (data.client_questionnaire || []).map(item => `
                        <div style="padding:14px; margin:12px 0; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px;">
                            <p><strong>Question ID:</strong> ${escapeHTML(item.question_id)}</p>
                            <p><strong>Missing Detail:</strong> ${escapeHTML(item.missing_detail)}</p>
                            <p><strong>Question:</strong> ${escapeHTML(item.question)}</p>
                            <p><strong>Priority:</strong> ${escapeHTML(item.priority)}</p>
                            <label>Client Response:</label>
                                <textarea
                                    data-question-id="${escapeHTML(item.question_id)}"
                                    rows="2"
                                    placeholder="Enter client's response..."
                                    style="width:100%; margin-top:8px; padding:10px; border:1px solid #cbd5e1; border-radius:6px;"
                                    >${escapeHTML(item.client_response || "")}</textarea>
                        </div>
                    `).join("")
                    || "<p>No questionnaire required. All key details are available.</p>"
                }
                                    <button
                    onclick="saveClientResponses(${newBriefId})"
                    style="margin-top:12px; padding:10px 18px; background:#2563eb; color:white; border:none; border-radius:6px; cursor:pointer;"
                >
                    Save Client Responses
                </button>
                <button
                    onclick="updateBriefWithResponses(${newBriefId})"
                    style="margin-top:12px; padding:10px 18px; background:#059669; color:white; border:none; border-radius:6px; cursor:pointer;"
                >
                    Update Project Brief
                </button>
            </div>
            <div class="result-card">
    <div id="changeTrackingContent">
    <h3>12. Change Tracking</h3>
    <p><strong>Original Request:</strong></p>

    <p><strong>Original Request:</strong></p>
    <p>${escapeHTML(data.original_request)}</p>

    <p><strong>Client Clarifications:</strong></p>

    ${
        (data.client_clarifications || []).map(item => `
            <div style="padding:12px; margin:10px 0; background:#ecfdf5; border:1px solid #a7f3d0; border-radius:8px;">
                <p><strong>Updated Detail:</strong> ${escapeHTML(item.missing_detail)}</p>
                <p><strong>New Information:</strong> ${escapeHTML(item.client_response)}</p>
            </div>
        `).join("")
        || "<p>No client changes recorded yet.</p>"
    }
        </div>
</div>
                <strong>Review Note</strong><br>
                ${escapeHTML(data.review_note)}
            </div>
        `;

        result.classList.remove("hidden");
        status.textContent = "Your project brief has been generated successfully.";

        result.scrollIntoView({behavior:"smooth"});

    } catch (error) {
        status.textContent = "Error: " + error.message;
    } finally {
        btn.disabled = false;
        btn.textContent = "Generate Project Brief →";
    }
}
function updateReadinessDashboard(data) {
    if (!data) return;

    document.getElementById("readinessDashboard").style.display = "block";

    document.getElementById("readinessScore").textContent =
        (data.readiness_score ?? 0) + "%";

    document.getElementById("missingCount").textContent =
        (data.missing_details || []).length;

    document.getElementById("highPriorityCount").textContent =
        (data.priority_classification || []).filter(
            item => item.priority === "High"
        ).length;

    document.getElementById("unclearCount").textContent =
        (data.unclear_requirements || []).length;
}
function copyBrief() {
    if (!latestBrief) return;

    const content = JSON.stringify(latestBrief, null, 2);
    navigator.clipboard.writeText(content)
        .then(() => alert("Brief copied successfully!"))
        .catch(() => alert("Copy was not available in this browser."));
}

function downloadBrief() {
    if (!latestBrief) return;

    const blob = new Blob(
        [JSON.stringify(latestBrief, null, 2)],
        {type:"application/json"}
    );

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "BriefReady_Project_Brief.json";
    link.click();
    URL.revokeObjectURL(link.href);
}

function showHistory() {
    setActiveNav("navHistory");
    const history = JSON.parse(
        localStorage.getItem("briefready_history") || "[]"
    );

    const historySection = document.getElementById("history");
    const historyContent = document.getElementById("historyContent");

    historySection.classList.remove("hidden");

    document.getElementById("result").classList.add("hidden");
    document.getElementById("inputPanel").classList.add("hidden");

    if (history.length === 0) {
        historyContent.innerHTML = `
            <p>No Brief History Yet. Generate your first brief!</p>
        `;
        return;
    }

    historyContent.innerHTML = history.map((item, index) => `
        <div class="result-card">
            <h3>Brief ${index + 1}</h3>
            <p><strong>Date:</strong> ${escapeHTML(item.date)}</p>
            <p>${escapeHTML(item.brief.original_request)}</p>
            <button class="secondary" onclick="viewHistoryBrief(${item.id})">
                View Brief
            </button>
            <button class="secondary"
                onclick="deleteBrief(${item.id})">
                Delete
            </button>
        </div>
    `).join("");

    historySection.scrollIntoView({ behavior: "smooth" });
}
function showComparison() {
    document.getElementById("inputPanel").classList.add("hidden");
    document.getElementById("result").classList.add("hidden");
    document.getElementById("history").classList.add("hidden");

    document.getElementById("comparison").classList.remove("hidden");

    document.getElementById("navDashboard").classList.remove("active");
    document.getElementById("navNewBrief").classList.remove("active");
    document.getElementById("navHistory").classList.remove("active");
    document.getElementById("navComparison").classList.add("active");

    const history = JSON.parse(
        localStorage.getItem("briefready_history") || "[]"
    );

    const first = document.getElementById("briefOne");
    const second = document.getElementById("briefTwo");

    first.innerHTML = '<option value="">Select first brief</option>';
    second.innerHTML = '<option value="">Select second brief</option>';

    history.forEach(item => {
        const option1 = new Option(
            item.brief.original_request.substring(0, 60),
            item.id
        );

        const option2 = new Option(
            item.brief.original_request.substring(0, 60),
            item.id
        );

        first.add(option1);
        second.add(option2);
    });
}
function compareBriefs() {
    const firstId = Number(document.getElementById("briefOne").value);
    const secondId = Number(document.getElementById("briefTwo").value);

    const history = JSON.parse(
        localStorage.getItem("briefready_history") || "[]"
    );

    const first = history.find(item => item.id === firstId);
    const second = history.find(item => item.id === secondId);

    const output = document.getElementById("comparisonResult");

    if (!first || !second) {
        output.innerHTML = "<p>Please select two saved briefs.</p>";
        return;
    }

    if (firstId === secondId) {
        output.innerHTML = "<p>Please select two different briefs.</p>";
        return;
    }

    const a = first.brief;
    const b = second.brief;

    const firstRequirements = [
    ...(a.confirmed_requirements || []),
    ...(a.unclear_requirements || [])
];

const secondRequirements = [
    ...(b.confirmed_requirements || []),
    ...(b.unclear_requirements || [])
];

const normalize = text =>
    text.toLowerCase().trim().replace(/[^\w\s]/g, "");

const commonRequirements = firstRequirements.filter(item =>
    secondRequirements.some(other =>
        normalize(item) === normalize(other)
    )
);

const onlyFirst = firstRequirements.filter(item =>
    !secondRequirements.some(other =>
        normalize(item) === normalize(other)
    )
);

const onlySecond = secondRequirements.filter(item =>
    !firstRequirements.some(other =>
        normalize(item) === normalize(other)
    )
);
const readinessDifference = Math.abs(
    (a.readiness_score || 0) - (b.readiness_score || 0)
);

const betterBrief =
    (a.readiness_score || 0) > (b.readiness_score || 0)
        ? "First Brief"
        : (b.readiness_score || 0) > (a.readiness_score || 0)
        ? "Second Brief"
        : "Both briefs have equal readiness";

const improvementSuggestions = [];

if ((a.missing_details || []).length > 0) {
    improvementSuggestions.push(
        "First Brief: Add the missing project details."
    );
}

if ((b.missing_details || []).length > 0) {
    improvementSuggestions.push(
        "Second Brief: Add the missing project details."
    );
}

if ((a.unclear_requirements || []).length > 0) {
    improvementSuggestions.push(
        "First Brief: Clarify vague requirements."
    );
}

if ((b.unclear_requirements || []).length > 0) {
    improvementSuggestions.push(
        "Second Brief: Clarify vague requirements."
    );
}
    output.innerHTML = `
        <div class="result-card">
            <h3>Brief Comparison</h3>

            <p><strong>First Brief:</strong></p>
            <p>${escapeHTML(a.original_request)}</p>

            <p><strong>Second Brief:</strong></p>
            <p>${escapeHTML(b.original_request)}</p>

            <hr>
            <h3>Common Requirements</h3>
${
    commonRequirements.length
        ? `<ul>${commonRequirements.map(item =>
            `<li>${escapeHTML(item)}</li>`
          ).join("")}</ul>`
        : "<p>No exact common requirements found.</p>"
}

<h3>Requirements Only in First Brief</h3>
${
    onlyFirst.length
        ? `<ul>${onlyFirst.map(item =>
            `<li>${escapeHTML(item)}</li>`
          ).join("")}</ul>`
        : "<p>No unique requirements found.</p>"
}

<h3>Requirements Only in Second Brief</h3>
${
    onlySecond.length
        ? `<ul>${onlySecond.map(item =>
            `<li>${escapeHTML(item)}</li>`
          ).join("")}</ul>`
        : "<p>No unique requirements found.</p>"
}
            <h3>Comparison Summary</h3>

<p>
    <strong>More Complete Brief:</strong>
    ${betterBrief}
</p>

<p>
    <strong>Readiness Score Difference:</strong>
    ${readinessDifference}%
</p>

<h3>Improvement Suggestions</h3>

${
    improvementSuggestions.length
        ? `<ul>${improvementSuggestions.map(item =>
            `<li>${escapeHTML(item)}</li>`
          ).join("")}</ul>`
        : "<p>Both briefs have no missing or unclear details.</p>"
}
            <h3>Readiness Score</h3>
            <p>First: ${a.readiness_score}%</p>
            <p>Second: ${b.readiness_score}%</p>

            <h3>Missing Details</h3>
            <p>First: ${(a.missing_details || []).length}</p>
            <p>Second: ${(b.missing_details || []).length}</p>

            <h3>Unclear Requirements</h3>
            <p>First: ${(a.unclear_requirements || []).length}</p>
            <p>Second: ${(b.unclear_requirements || []).length}</p>
        </div>
    `;
}
function exportComparisonPDF() {
    const content = document.getElementById("comparisonResult");

    if (!content || !content.innerHTML.trim()) {
        alert("Please compare two briefs first.");
        return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        alert("Please allow pop-ups to export the PDF.");
        return;
    }

    printWindow.document.write(`
        <html>
        <head>
            <title>BriefReady - Comparison Report</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 30px;
                    color: #1e293b;
                }

                h1, h2, h3 {
                    color: #1e40af;
                }

                .result-card {
                    border: 1px solid #ddd;
                    padding: 20px;
                    border-radius: 10px;
                }

                p, li {
                    line-height: 1.6;
                }
            </style>
        </head>
        <body>
            <h1>BriefReady</h1>
            <h2>Project Brief Comparison Report</h2>
            ${content.innerHTML}
        </body>
        </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    printWindow.onload = function () {
        printWindow.print();
    };
}
function deleteBrief(id) {
    if (!confirm("Are you sure you want to delete this brief?")) {
        return;
    }

    let history = JSON.parse(
        localStorage.getItem("briefready_history") || "[]"
    );

    history = history.filter(item => item.id !== id);

    localStorage.setItem(
        "briefready_history",
        JSON.stringify(history)
    );

    showHistory();

    alert("Brief deleted successfully!");
}
function clearAllHistory() {
    if (!confirm("Are you sure you want to delete all saved briefs?")) {
        return;
    }

    localStorage.removeItem("briefready_history");

    showHistory();

    alert("All brief history cleared successfully!");
}

function viewHistoryBrief(id) {
    const history = JSON.parse(
        localStorage.getItem("briefready_history") || "[]"
    );

    const selected = history.find(item => item.id === id);

    if (!selected) {
        alert("Brief not found.");
        return;
    }

    latestBrief = selected.brief;
    console.log("Updated Client Questionnaire:", latestBrief.client_questionnaire);
    const data = selected.brief;

    const result = document.getElementById("result");
    const resultContent = document.getElementById("resultContent");

    setActiveNav("navHistory");

    document.getElementById("history").classList.add("hidden");
    document.getElementById("inputPanel").classList.add("hidden");

    result.classList.remove("hidden");
    updateReadinessDashboard(data);

    resultContent.innerHTML = `
        <div class="result-card">
            <h3>01. Original Request</h3>
            <p>${escapeHTML(data.original_request)}</p>
        </div>

        <div class="result-card">
            <h3>02. Explicitly Provided Statements</h3>
            ${createList(data.confirmed_requirements || [])}
        </div>

        <div class="result-card">
            <h3>03. Unclear Requirements</h3>
            ${createList(data.unclear_requirements || [])}
        </div>

        <div class="result-card">
            <h3>04. Missing Details</h3>
            ${createList(data.missing_details || [])}
        </div>

        <div class="result-card">
            <h3>05. Priority Classification</h3>
            ${
                (data.priority_classification || []).map(item => `
                    <p>
                        <strong>${escapeHTML(item.detail)}</strong>
                        — <span class="priority-${item.priority.toLowerCase()}">
                            ${escapeHTML(item.priority)} Priority
                        </span>
                    </p>
                `).join("")
                || "<p>No missing details to classify.</p>"
            }
        </div>

        <div class="result-card">
            <h3>06. Questions for Client</h3>
            ${createList(data.client_questions || [])}
        </div>

        <div class="result-card">
            <h3>07. Suggested Deliverables</h3>
            ${createList(data.deliverables_checklist || [])}
        </div>

        <div class="result-card">
            <h3>08. Project Scope Analysis</h3>
            ${createList(data.project_scope || [])}
        </div>

        <div class="result-card">
            <h3>09. Risk Analysis</h3>
            ${
                (data.risk_analysis || []).map(item => `
                    <div style="padding:14px; margin:12px 0; background:#fff7ed; border:1px solid #fed7aa; border-radius:8px;">
                        <p><strong>Risk:</strong> ${escapeHTML(item.risk)}</p>
                        <p><strong>Related Detail:</strong> ${escapeHTML(item.related_detail)}</p>
                        <p><strong>Priority:</strong> ${escapeHTML(item.priority)}</p>
                        <p><strong>Status:</strong> ${escapeHTML(item.status)}</p>
                    </div>
                `).join("")
                || "<p>No risk information available.</p>"
            }
        </div>

        <div class="result-card">
            <h3>10. Requirement Traceability</h3>
            ${
                (data.requirement_traceability || []).map(item => `
                    <div style="padding:14px; margin:12px 0; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px;">
                        <p><strong>Requirement ID:</strong> ${escapeHTML(item.requirement_id)}</p>
                        <p><strong>Requirement:</strong> ${escapeHTML(item.requirement)}</p>
                        <p><strong>Source:</strong> ${escapeHTML(item.source)}</p>
                        <p><strong>Classification:</strong> ${escapeHTML(item.classification)}</p>
                        <p><strong>Verification Status:</strong> ${escapeHTML(item.verification_status)}</p>
                    </div>
                `).join("")
                || "<p>No traceability data available.</p>"
            }
        </div>
                <div class="result-card">
            <h3>11. Smart Client Questionnaire</h3>

            ${
                (data.client_questionnaire || []).map(item => `
                    <div style="padding:14px; margin:12px 0; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px;">
                        <p><strong>Question ID:</strong> ${escapeHTML(item.question_id)}</p>
                        <p><strong>Missing Detail:</strong> ${escapeHTML(item.missing_detail)}</p>
                        <p><strong>Question:</strong> ${escapeHTML(item.question)}</p>
                        <p><strong>Priority:</strong> ${escapeHTML(item.priority)}</p>
                       <label>Client Response:</label>
                        <textarea
                            data-question-id="${escapeHTML(item.question_id)}"
                            rows="2"
                            placeholder="Enter client's response..."
                            style="width:100%; margin-top:8px; padding:10px; border:1px solid #cbd5e1; border-radius:6px;"
                        >${escapeHTML(item.client_response || "")}</textarea>
                    </div>
                `).join("")
                               || "<p>No questionnaire data available.</p>"
            }

            <button
                onclick="saveClientResponses(${id})"
                style="margin-top:12px; padding:10px 18px; background:#2563eb; color:white; border:none; border-radius:6px; cursor:pointer;"
            >
                Save Client Responses
            </button>
        </div>
        <div class="result-card">
    <h3>12. Change Tracking</h3>

    <p><strong>Original Request:</strong></p>
    <p>${escapeHTML(data.original_request)}</p>

    <p><strong>Client Clarifications:</strong></p>

    ${
        (data.client_clarifications || []).map(item => `
            <div style="padding:12px; margin:10px 0; background:#ecfdf5; border:1px solid #a7f3d0; border-radius:8px;">
                <p><strong>Updated Detail:</strong> ${escapeHTML(item.missing_detail)}</p>
                <p><strong>New Information:</strong> ${escapeHTML(item.client_response)}</p>
            </div>
        `).join("")
        || "<p>No client changes recorded yet.</p>"
    }
</div>
        <div class="note">
            <strong>Review Note</strong><br>
            ${escapeHTML(data.review_note || "")}
        </div>
    `;

        result.scrollIntoView({ behavior: "smooth" });
}

function saveClientResponses(briefId) {
    const history = JSON.parse(
        localStorage.getItem("briefready_history") || "[]"
    );

    const selected = history.find(item => item.id === briefId);
    console.log("Selected brief:", selected);
    if (!selected) {
        alert("Brief not found.");
        return;
    }

    const textareas = document.querySelectorAll(
        "#resultContent textarea[data-question-id]"
    );
    console.log("Found textareas:", textareas.length);
    textareas.forEach(textarea => {
        const question = selected.brief.client_questionnaire.find(
            item => item.question_id === textarea.dataset.questionId
        );

        if (question) {
            question.client_response = textarea.value.trim();
        }
    });

    localStorage.setItem("briefready_history", JSON.stringify(history));

    latestBrief = selected.brief;

    console.log("Updated Client Questionnaire:", latestBrief.client_questionnaire);

    alert("Client responses saved successfully!");
}
function updateBriefWithResponses(briefId) {
    saveClientResponses(briefId);

    const history = JSON.parse(
        localStorage.getItem("briefready_history") || "[]"
    );

    const selected = history.find(item => item.id === briefId);

    if (!selected) {
        alert("Brief not found.");
        return;
    }
    const responses = selected.brief.client_questionnaire
        .filter(item =>
            item.client_response &&
            item.client_response.trim() !== "" &&
            item.client_response.trim().toLowerCase() !== "not decided yet"
        );

    if (responses.length === 0) {
        alert("Please enter at least one client response.");
        return;
    }

    selected.brief.client_clarifications = responses.map(item => ({
        missing_detail: item.missing_detail,
        client_question: item.question,
        client_response: item.client_response
    }));

    localStorage.setItem(
        "briefready_history",
        JSON.stringify(history)
    );

    latestBrief = selected.brief;
    const changeTracking = document.getElementById("changeTrackingContent");
    console.log("Change Tracking Element:", changeTracking);
if (changeTracking) {
    changeTracking.innerHTML = `
        <p><strong>Original Request:</strong></p>
        <p>${escapeHTML(selected.brief.original_request)}</p>

        <p><strong>Client Clarifications:</strong></p>

        ${
            selected.brief.client_clarifications.map(item => `
                <div style="padding:12px; margin:10px 0; background:#ecfdf5; border:1px solid #a7f3d0; border-radius:8px;">
                    <p><strong>Updated Detail:</strong> ${escapeHTML(item.missing_detail)}</p>
                    <p><strong>New Information:</strong> ${escapeHTML(item.client_response)}</p>
                </div>
            `).join("")
        }
    `;
}

    alert("Project Brief updated with client responses!");
}
