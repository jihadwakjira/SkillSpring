const courseForm = document.getElementById("courseForm");
const courseMessage = document.getElementById("courseMessage");
let coursesCache = [];

function showMessage(element, text, isError = false) { element.textContent = text; element.classList.toggle("error", isError); }
function escapeHtml(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

async function loadCourses() {
    const box = document.getElementById("courseList");
    try {
        const response = await apiRequest("/admin/courses");
        if (!response.ok) throw new Error("Could not load courses.");
        coursesCache = await response.json();
        box.innerHTML = coursesCache.length ? coursesCache.map(c => `<article class="admin-course"><div><h3>${escapeHtml(c.title)}</h3><p>${escapeHtml(c.category || "Uncategorised")} · ${c.published ? "Published" : "Draft"}</p><p>${escapeHtml(c.description)}</p><small>${c.materials.length} learning file(s)</small></div><div class="button-row"><button type="button" class="secondary-btn" data-edit="${c.id}">Edit</button><button type="button" class="danger-btn" data-delete="${c.id}">Delete</button></div></article>`).join("") : "No courses yet. Add your first course above.";
        const select = document.getElementById("uploadCourseId");
        select.innerHTML = '<option value="">Choose a course</option>' + coursesCache.map(c => `<option value="${c.id}">${escapeHtml(c.title)}</option>`).join("");
    } catch (e) { box.textContent = e.message; }
}

function resetCourseForm() { courseForm.reset(); document.getElementById("courseId").value = ""; document.getElementById("courseFormTitle").textContent = "Add a course"; }
courseForm.addEventListener("submit", async event => {
    event.preventDefault();
    const id = document.getElementById("courseId").value;
    const payload = { title: document.getElementById("courseTitle").value.trim(), category: document.getElementById("courseCategory").value.trim(), description: document.getElementById("courseDescription").value.trim(), published: document.getElementById("coursePublished").checked };
    try {
        const response = await apiRequest(id ? `/admin/courses/${id}` : "/admin/courses", { method: id ? "PUT" : "POST", body: JSON.stringify(payload) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not save course.");
        showMessage(courseMessage, "Course saved successfully."); resetCourseForm(); await loadCourses();
    } catch (e) { showMessage(courseMessage, e.message, true); }
});

document.getElementById("courseList").addEventListener("click", async event => {
    const editId = event.target.dataset.edit, deleteId = event.target.dataset.delete;
    if (editId) {
        const c = coursesCache.find(x => String(x.id) === editId); if (!c) return;
        document.getElementById("courseId").value = c.id; document.getElementById("courseTitle").value = c.title;
        document.getElementById("courseCategory").value = c.category || ""; document.getElementById("courseDescription").value = c.description;
        document.getElementById("coursePublished").checked = c.published; document.getElementById("courseFormTitle").textContent = "Edit course";
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (deleteId && confirm("Delete this course and its material records?")) {
        try { const r = await apiRequest(`/admin/courses/${deleteId}`, { method: "DELETE" }); if (!r.ok) throw new Error("Delete failed."); await loadCourses(); }
        catch (e) { showMessage(courseMessage, e.message, true); }
    }
});

document.getElementById("resetCourseBtn").addEventListener("click", resetCourseForm);
document.getElementById("refreshCoursesBtn").addEventListener("click", loadCourses);

document.getElementById("uploadForm").addEventListener("submit", async event => {
    event.preventDefault(); const id = document.getElementById("uploadCourseId").value; const file = document.getElementById("materialFile").files[0];
    if (!id || !file) return;
    const form = new FormData(); form.append("file", file); showMessage(document.getElementById("uploadMessage"), "Uploading...");
    try { const r = await apiRequest(`/admin/courses/${id}/materials`, { method: "POST", body: form }); const data = await r.json(); if (!r.ok) throw new Error(data.message || "Upload failed.");
        showMessage(document.getElementById("uploadMessage"), "File uploaded successfully."); event.target.reset(); await loadCourses();
    } catch (e) { showMessage(document.getElementById("uploadMessage"), e.message, true); }
});

async function loadStudents() {
    const tbody = document.getElementById("studentRows");
    try { const r = await apiRequest("/admin/students"); if (!r.ok) throw new Error("Could not load student list."); const students = await r.json();
        tbody.innerHTML = students.length ? students.map(s => `<tr><td>${s.id}</td><td>${escapeHtml(s.name)}</td><td>${escapeHtml(s.email)}</td></tr>`).join("") : '<tr><td colspan="3">No students registered yet.</td></tr>';
    } catch (e) { tbody.innerHTML = `<tr><td colspan="3">${escapeHtml(e.message)}</td></tr>`; }
}

document.getElementById("downloadCsvBtn").addEventListener("click", async () => {
    const msg = document.getElementById("studentMessage");
    try { const r = await apiRequest("/admin/students.csv"); if (!r.ok) throw new Error("CSV export failed."); const blob = await r.blob();
        const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "skillspring-students.csv"; a.click(); URL.revokeObjectURL(url); showMessage(msg, "Student list downloaded.");
    } catch (e) { showMessage(msg, e.message, true); }
});

// Opens a printable student report. In the browser print dialog, choose "Save as PDF".
document.getElementById("downloadPdfBtn").addEventListener("click", async () => {
    const msg = document.getElementById("studentMessage");
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
        showMessage(msg, "Please allow pop-ups for this website, then try again.", true);
        return;
    }
    try {
        showMessage(msg, "Preparing student report...");
        const r = await apiRequest("/admin/students");
        if (!r.ok) throw new Error("Could not prepare the student report.");
        const students = await r.json();
        const rows = students.map(student => `<tr><td>${escapeHtml(student.id)}</td><td>${escapeHtml(student.name)}</td><td>${escapeHtml(student.email)}</td></tr>`).join("");
        printWindow.document.open();
        printWindow.document.write(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>SkillSpring Registered Students</title><style>
            body{font-family:Arial,sans-serif;margin:32px;color:#172033}h1{margin-bottom:6px}p{color:#596579}.report-meta{margin-bottom:22px;font-size:13px}
            table{width:100%;border-collapse:collapse;margin-top:18px}th,td{border:1px solid #cbd5e1;padding:10px;text-align:left;font-size:12px}th{background:#eef2f7}
            @media print{body{margin:12mm}button{display:none}}
        </style></head><body><h1>SkillSpring — Registered Students</h1><p class="report-meta">Generated: ${escapeHtml(new Date().toLocaleString())} · Total students: ${students.length}</p>
        <table><thead><tr><th>ID</th><th>Name</th><th>Email</th></tr></thead><tbody>${rows || '<tr><td colspan="3">No students registered.</td></tr>'}</tbody></table>
        <p>Confidential student information — for authorized owner use only.</p><script>window.onload=()=>window.print();<\/script></body></html>`);
        printWindow.document.close();
        showMessage(msg, "Report ready. Choose Save as PDF in the print dialog.");
    } catch (e) {
        printWindow.close();
        showMessage(msg, e.message, true);
    }
});

(async () => { const user = await requireRole("ADMIN"); if (!user) return; await Promise.all([loadCourses(), loadStudents()]); })();
