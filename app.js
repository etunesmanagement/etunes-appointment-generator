
/* =========================================================
   E-TUNES EXPERIENCE MANAGEMENT
   HR DOCUMENT GENERATOR
   Complete application script
   ========================================================= */

"use strict";

/* =========================================================
   COMPANY SETTINGS
   ========================================================= */

const COMPANY_NAME = "E-Tunes Experience Management";

const SIGNATORY = {
  name: "Aqeeb Shariff",
  designation: "Human Resources",
  company: COMPANY_NAME,
  email: "Admin@etuneconsulting.in",
  phone: "+91 9066772453",
  label: "Authorised Signatory"
};

const $ = id => document.getElementById(id);

const val = id => {
  const element = $(id);
  return element ? element.value.trim() : "";
};

const numberVal = id => {
  const value = Number(val(id));
  return Number.isFinite(value) && value >= 0 ? value : 0;
};

const ASSETS = {
  letterhead: "assets/letterhead.png",
  continuation: "assets/continuation_page.png",
  companySeal: "assets/company-seal.png",
  signature: "assets/aqeeb-signature.png"
};

/*
  BASIC CLIENT-SIDE LOGIN ONLY.
  GitHub Pages cannot securely protect passwords stored here.
*/

const USERS = [
  {
    username: "SHARIFF",
    password: "Allah@143",
    displayName: "Aqeeb Shariff"
  }
];

let currentUser = null;

const PAGE = {
  width: 210,
  height: 297,
  left: 21,
  right: 189,
  bottom: 278,
  firstStart: 70,
  continuationStart: 30
};

const pdfState = {
  letterhead: null,
  continuation: null,
  companySeal: null,
  signature: null
};

/* =========================================================
   GENERAL HELPERS
   ========================================================= */

function money(value) {
  return "Rs. " + Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function rupeeAmount(value) {
  return "Rs. " + Math.round(Number(value || 0)).toLocaleString("en-IN") + "/-";
}

function numberToIndianWords(number) {
  number = Math.floor(Math.abs(Number(number) || 0));

  if (number === 0) return "Zero";

  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six",
    "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
    "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen"
  ];

  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty",
    "Sixty", "Seventy", "Eighty", "Ninety"
  ];

  function underThousand(n) {
    let result = "";

    if (n >= 100) {
      result += ones[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }

    if (n >= 20) {
      result += tens[Math.floor(n / 10)] + " ";
      n %= 10;
    }

    if (n > 0) result += ones[n] + " ";

    return result.trim();
  }

  const parts = [];

  const crore = Math.floor(number / 10000000);
  number %= 10000000;

  const lakh = Math.floor(number / 100000);
  number %= 100000;

  const thousand = Math.floor(number / 1000);
  number %= 1000;

  const hundred = number;

  if (crore) parts.push(underThousand(crore) + " Crore");
  if (lakh) parts.push(underThousand(lakh) + " Lakh");
  if (thousand) parts.push(underThousand(thousand) + " Thousand");
  if (hundred) parts.push(underThousand(hundred));

  return parts.join(" ").trim();
}

function amountInWords(value) {
  return "Rupees " + numberToIndianWords(value) + " Only";
}

function dateFmt(value) {
  if (!value) return "________________";

  const date = new Date(value + "T00:00:00");

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function safeFileName(value) {
  return String(value || "Employee")
    .replace(/[^a-z0-9_-]/gi, "_")
    .replace(/_+/g, "_");
}

function setMessage(id, message, success = false) {
  const element = $(id);
  if (!element) return;

  element.textContent = message;
  element.classList.toggle("success", success);
}

function getPDF() {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert("PDF library could not be loaded. Please refresh the page.");
    return null;
  }

  return new window.jspdf.jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;

      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0);

      resolve({
        data: canvas.toDataURL("image/png"),
        width: image.naturalWidth,
        height: image.naturalHeight
      });
    };

    image.onerror = () => reject(new Error("Unable to load image: " + src));
    image.src = src;
  });
}

async function loadAssets() {
  const status = $("assetStatus");
  const messages = [];

  try {
    pdfState.letterhead = await loadImage(ASSETS.letterhead);
    messages.push("Official letterhead loaded.");
  } catch (error) {
    pdfState.letterhead = null;
    messages.push("Letterhead not found. Check assets/letterhead.png.");
  }

  try {
    pdfState.continuation = await loadImage(ASSETS.continuation);
  } catch (error) {
    pdfState.continuation = null;
  }

  try {
    pdfState.companySeal = await loadImage(ASSETS.companySeal);
    messages.push("Company artwork loaded.");
  } catch (error) {
    pdfState.companySeal = null;
    messages.push("Company artwork missing: assets/company-seal.png.");
  }

  try {
    pdfState.signature = await loadImage(ASSETS.signature);
    messages.push("Signature artwork loaded.");
  } catch (error) {
    pdfState.signature = null;
    messages.push("Signature artwork missing: assets/aqeeb-signature.png.");
  }

  if (status) status.textContent = messages.join(" ");
}

function addStationery(doc, firstPage = false) {
  const image = firstPage
    ? pdfState.letterhead
    : (pdfState.continuation || pdfState.letterhead);

  if (!image) return;

  doc.addImage(
    image.data,
    "PNG",
    0,
    0,
    PAGE.width,
    PAGE.height
  );
}

function addPage(doc, firstPage = false) {
  if (!firstPage) doc.addPage();

  addStationery(doc, firstPage);
  return firstPage ? PAGE.firstStart : PAGE.continuationStart;
}

/*
  Paragraph helper with automatic continuation pages.
*/

function addParagraph(doc, text, y, options = {}) {
  const x = options.x || PAGE.left;
  const width = options.width || PAGE.right - PAGE.left;
  const lineHeight = options.lineHeight || 5;
  const fontSize = options.fontSize || 10;
  const spacing = options.spacing ?? 3;

  doc.setFont("helvetica", options.bold ? "bold" : "normal");
  doc.setFontSize(fontSize);

  const lines = doc.splitTextToSize(String(text || ""), width);

  let currentY = y;

  lines.forEach(line => {
    if (currentY + lineHeight > PAGE.bottom) {
      currentY = addPage(doc, false);
    }

    doc.text(line, x, currentY);
    currentY += lineHeight;
  });

  return currentY + spacing;
}

function addHeading(doc, heading, y) {
  if (y + 10 > PAGE.bottom) y = addPage(doc, false);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(18, 59, 80);
  doc.text(heading, PAGE.left, y);

  doc.setDrawColor(22, 123, 128);
  doc.line(PAGE.left, y + 2, PAGE.right, y + 2);

  doc.setTextColor(38, 54, 62);
  return y + 10;
}

function addLabelValue(doc, label, value, x, y, labelWidth = 38) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(label, x, y);

  doc.setFont("helvetica", "normal");
  doc.text(String(value || "-"), x + labelWidth, y);
}

/*
  ONE STANDARD SIGNATORY BLOCK FOR ALL FOUR DOCUMENTS.
  Automatically moves the complete block to a new page if needed.
*/

function addSignatoryBlock(doc, y) {
  // Two-column layout: original company artwork on the left,
  // original signature artwork with the HR details on the right.
  const leftX = PAGE.left;
  const rightX = 108;
  const sealWidth = 67;
  const signatureWidth = 67;
  const signatureHeight = pdfState.signature
    ? signatureWidth * (pdfState.signature.height / pdfState.signature.width)
    : 0;

  const requiredSpace = Math.max(signatureHeight + 23, 34);

  // Keep the complete signatory block together and never overlap body text.
  if (y + requiredSpace > PAGE.bottom) {
    y = addPage(doc, false) + 5;
  }

  doc.setTextColor(38, 54, 62);

  if (pdfState.companySeal) {
    const sealHeight = sealWidth *
      (pdfState.companySeal.height / pdfState.companySeal.width);
    doc.addImage(
      pdfState.companySeal.data, "PNG",
      leftX, y + 5, sealWidth, sealHeight,
      undefined, "FAST"
    );
  }

  if (pdfState.signature) {
    doc.addImage(
      pdfState.signature.data, "PNG",
      rightX, y, signatureWidth, signatureHeight,
      undefined, "FAST"
    );
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7);
    doc.text("[Signature artwork missing]", rightX, y + 5);
  }

  let detailY = y + Math.max(signatureHeight, 25) + 2;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text(SIGNATORY.name + " – " + SIGNATORY.label, rightX, detailY);
  detailY += 4.2;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.text(SIGNATORY.designation, rightX, detailY);
  detailY += 4.2;
  doc.setFontSize(6.7);
  doc.text(SIGNATORY.company, rightX, detailY);
  detailY += 4.2;
  doc.setFontSize(6.2);
  doc.text(SIGNATORY.email, rightX, detailY);
  detailY += 4.2;
  doc.text(SIGNATORY.phone, rightX, detailY);

  doc.setTextColor(38, 54, 62);
  return detailY + 2;
}

function escapeHTML(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

/* =========================================================
   LOGIN
   ========================================================= */

function showApplication(user) {
  currentUser = user;

  if ($("loginScreen")) {
    $("loginScreen").hidden = true;
    $("loginScreen").style.display = "none";
  }

  if ($("appShell")) {
    $("appShell").hidden = false;
    $("appShell").style.display = "block";
  }

  if ($("loggedInName")) {
    $("loggedInName").textContent = user.displayName;
  }

  showView("dashboardView");
}

function logout() {
  currentUser = null;

  if ($("appShell")) {
    $("appShell").hidden = true;
    $("appShell").style.display = "none";
  }

  if ($("loginScreen")) {
    $("loginScreen").hidden = false;
    $("loginScreen").style.display = "";
  }

  if ($("loginPassword")) $("loginPassword").value = "";
  if ($("loginUsername")) $("loginUsername").value = "";

  setMessage("loginMessage", "");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

const loginForm = $("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const username = val("loginUsername").toLowerCase();
    const password = val("loginPassword");

    const user = USERS.find(account =>
      account.username.toLowerCase() === username &&
      account.password === password
    );

    if (!user) {
      setMessage("loginMessage", "Invalid username or password.");
      return;
    }

    setMessage("loginMessage", "");
    showApplication(user);
  });
}

if ($("logoutButton")) {
  $("logoutButton").addEventListener("click", logout);
}

/* =========================================================
   NAVIGATION
   ========================================================= */

const VIEW_TITLES = {
  dashboardView: "Dashboard",
  appointmentView: "Offer Letter Generator",
  salaryView: "Salary Slip Generator",
  experienceView: "Experience & Relieving Letter Generator",
  relievingView: "Relieving Letter Generator"
};

function showView(viewId) {
  if (!VIEW_TITLES[viewId]) return;

  document.querySelectorAll(".view").forEach(view => {
    const isActive = view.id === viewId;
    view.hidden = !isActive;
    view.style.display = isActive ? "block" : "none";
  });

  document.querySelectorAll(".nav-button").forEach(button => {
    button.classList.toggle("active", button.dataset.view === viewId);
  });

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

document.querySelectorAll("[data-view]").forEach(button => {
  button.addEventListener("click", () => {
    if (!currentUser) return;
    showView(button.dataset.view);
  });
});

document.querySelectorAll("[data-open-view]").forEach(button => {
  button.addEventListener("click", () => {
    if (!currentUser) return;
    showView(button.dataset.openView);
  });
});

/* =========================================================
   OFFER LETTER - E-TUNES EXPERIENCE MANAGEMENT
   ========================================================= */

function getOfferData() {
  return {
    name: val("name"),
    empId: val("empId"),
    designation: val("designation"),
    department: val("department"),
    joining: val("joining"),
    issue: val("issue"),
    salary: numberVal("salary"),
    location: val("location"),
    email: val("email"),
    phone: val("phone")
  };
}

function validateOffer(data) {
  if (
    !data.name ||
    !data.empId ||
    !data.designation ||
    !data.joining ||
    !data.issue
  ) {
    setMessage("message", "Please complete the required employee details.");
    return false;
  }

  if (data.salary <= 0) {
    setMessage("message", "Please enter a valid monthly salary.");
    return false;
  }

  return true;
}

function getOfferSections(data) {
  const monthly = Math.round(data.salary);
  const annual = monthly * 12;

  return [
    {
      title: "1. Compensation Details",
      paragraphs: [
        "Your annual Cost to Company (CTC) will be " +
        rupeeAmount(annual) + " (" + amountInWords(annual) +
        ") per annum.",

        "Your monthly gross salary will be " +
        rupeeAmount(monthly) + " (" + amountInWords(monthly) + ").",

        "The salary cycle will be from the 1st day to the last day of each calendar month. Salary will be paid on the 15th day of the following month, subject to applicable payroll processing.",

        "A monthly deduction of Rs. 300/- towards the Medical Insurance premium will be made from your salary."
      ]
    },

    {
      title: "2. Employment Terms",
      paragraphs: [
        "You will be employed on a full-time basis with " + COMPANY_NAME + ".",

        "You will be on probation for a period of one year from your date of joining. Your performance and suitability will be reviewed during this period. Confirmation of employment will be communicated to you in writing by the management.",

        "Your working schedule will be six days a week, from 10:00 AM to 7:00 PM, with one rotational weekly off.",

        "You are required to comply with all company rules, regulations, policies, procedures and instructions issued by the management from time to time.",

        "A mandatory notice period of 15 days is applicable in the event of resignation. Any waiver or reduction of the notice period must be approved by the management in writing. Where permitted by applicable law and the employment terms, the company may recover the applicable amount for an unserved notice period. Full and final settlement will be processed after completion of the required handover and clearance formalities."
      ]
    },

    {
      title: "3. Documentation & Verification",
      paragraphs: [
        "You are required to submit the following documents within one week of joining:",
        "1. One recent passport-size photograph.",
        "2. Aadhaar Card.",
        "3. PAN Card.",
        "4. Bank account details.",
        "5. Last three months' salary slips or bank statements, if applicable.",
        "6. Previous employer's offer letter, experience letter and relieving letter, wherever applicable.",
        "7. Educational qualification marksheets and certificates.",
        "All documents and information submitted will be subject to verification. Failure to submit the required documents or any discrepancy identified during verification may be dealt with in accordance with company policy and applicable law."
      ]
    },

    {
      title: "4. Dress Code Policy",
      paragraphs: [
        "Monday to Thursday - Formal Wear",
        "Men: Formal shirts and trousers with formal shoes. Clothing must be clean, neat and properly maintained.",
        "Women: Formal shirts, trousers, formal tops, kurtas or other appropriate formal office attire. Clothing must be professional and suitable for the workplace.",
        "Friday to Sunday - Smart Casual Wear",
        "Men: Smart casual shirts, polo T-shirts, appropriate trousers or jeans and clean footwear.",
        "Women: Smart casual tops, kurtas, trousers, jeans or other appropriate casual office attire.",
        "All employees are expected to maintain a neat and professional appearance. Clothing that is inappropriate for a professional workplace is not permitted. Management may issue further instructions regarding dress standards whenever required."
      ]
    },

    {
      title: "5. Week Off / Leave / Paid Leave Policy",
      paragraphs: [
        "1. Employees will follow a six-day working schedule with one rotational weekly off, as assigned by management.",
        "2. Planned leave must be requested in advance and approved by the reporting manager or management.",
        "3. Leave taken without approval or beyond the available leave entitlement may be treated as unpaid leave, subject to company policy and applicable law.",
        "4. Weekly offs will be assigned on a rotational basis depending on business and operational requirements.",
        "5. Employees required to work on an assigned weekly off may be considered for a compensatory off, subject to prior approval and company policy.",
        "6. Sandwich leave may be applied when leave is taken around weekly offs or holidays, in accordance with the company's applicable leave policy and law.",
        "7. Employees may avail up to two half-days or early exits in a month, subject to prior approval. Early exit requests will be considered only after 5:00 PM and must be approved by the reporting manager.",
        "8. Annual salary reviews may be conducted based on performance, attendance, business requirements and management approval. A salary revision is not automatic.",
        "9. Paid leave eligibility will begin after confirmation of employment, subject to the company's leave policy and applicable statutory requirements.",
        "10. Employees must complete the prescribed separation process and clearance formalities before leaving the organisation.",
        "11. Experience, relieving or other employment-related letters may not be issued where an employee leaves before completing six months of service or leaves without following the required separation process, subject to applicable law.",
        "12. A mandatory notice period of 15 days applies to resignation unless otherwise waived or modified in writing by management.",
        "13. Leave requests must be properly communicated. Unauthorised absence may be dealt with under the company's attendance and disciplinary policies.",
        "14. A replacement employee ID card, if lost or damaged, will attract a charge of Rs. 500/-, subject to company policy."
      ]
    },

    {
      title: "6. Work Practice Policy",
      paragraphs: [
        "The standard work schedule will be six days per week, with one rotational weekly off assigned by management.",
        "Working hours will be from 10:00 AM to 7:00 PM, unless otherwise communicated by management.",
        "Weekly offs and work schedules may be adjusted according to operational and business requirements.",
        "Work on public holidays may be required depending on business needs. Any applicable adjustment or compensatory arrangement will be governed by company policy and applicable law.",
        "The salary cycle will run from the 1st to the last day of each month, with salary normally paid on the 15th of the following month.",
        "Full and final settlement will normally be processed within 60 to 90 days after completion of handover, return of company property and all required clearance formalities, subject to applicable law."
      ]
    },

    {
      title: "7. Employee Acceptance",
      paragraphs: [
        "I acknowledge that I have read, understood and accepted the terms and conditions stated in this letter of appointment. I agree to abide by the policies, procedures and rules of " + COMPANY_NAME + " as communicated to me from time to time.",
        "I confirm that the information and documents provided by me are true and correct to the best of my knowledge.",
        "Employee Name: " + data.name,
        "Employee Signature: __________________________________",
        "Date: __________________________________"
      ]
    }
  ];
}

function addOfferEmployeeTable(doc, data, y) {
  const rows = [
    ["EMPLOYEE ID", data.empId, "DATE OF JOINING", dateFmt(data.joining)],
    ["EMPLOYEE NAME", data.name, "ISSUE DATE", dateFmt(data.issue)],
    ["DESIGNATION", data.designation, "DEPARTMENT", data.department]
  ];

  const x = PAGE.left;
  const rowHeight = 11;
  const colWidths = [28, 54, 30, 56];

  doc.setDrawColor(205, 218, 222);
  doc.setFontSize(8);

  rows.forEach(row => {
    let currentX = x;

    row.forEach((cell, cellIndex) => {
      const cellWidth = colWidths[cellIndex];

      if (cellIndex % 2 === 0) {
        doc.setFillColor(239, 246, 247);
        doc.rect(currentX, y, cellWidth, rowHeight, "FD");
        doc.setFont("helvetica", "bold");
        doc.setTextColor(18, 59, 80);
      } else {
        doc.setFillColor(255, 255, 255);
        doc.rect(currentX, y, cellWidth, rowHeight, "FD");
        doc.setFont("helvetica", "normal");
        doc.setTextColor(38, 54, 62);
      }

      const lines = doc.splitTextToSize(String(cell || "-"), cellWidth - 3);
      doc.text(lines.slice(0, 2), currentX + 1.5, y + 5);

      currentX += cellWidth;
    });

    y += rowHeight;
  });

  doc.setTextColor(38, 54, 62);
  return y + 7;
}

function buildOfferPDF(data) {
  const doc = getPDF();
  if (!doc) return;

  let y = addPage(doc, true);

  doc.setTextColor(18, 59, 80);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("LETTER OF APPOINTMENT", 105, y, { align: "center" });

  y += 11;
  y = addOfferEmployeeTable(doc, data, y);

  y = addParagraph(doc, "Dear " + data.name + ",", y, {
    bold: true
  });

  y = addParagraph(
    doc,
    "We are pleased to offer you the position of " +
    data.designation + " at " + COMPANY_NAME + ".",
    y
  );

  const workLocation = data.location ||
    "the work location assigned by the management";

  y = addParagraph(
    doc,
    "Your date of joining will be " + dateFmt(data.joining) +
    ". You will report to the reporting manager assigned by the management. Your work location will be " +
    workLocation + ".",
    y
  );

  y = addParagraph(
    doc,
    "We believe that your skills, qualifications and experience are suitable for this position. We look forward to your contribution, professional development and growth with our organisation.",
    y
  );

  getOfferSections(data).forEach(section => {
    y = addHeading(doc, section.title, y);

    section.paragraphs.forEach(paragraph => {
      y = addParagraph(doc, paragraph, y, {
        fontSize: 8.8,
        lineHeight: 4.2,
        spacing: 1.5
      });
    });

    y += 1;
  });

  if (y + 5 + 25 > PAGE.bottom) y = addPage(doc, false);

  y = addParagraph(doc, "For " + COMPANY_NAME, y, {
    bold: true
  });

  y += 5;
  addSignatoryBlock(doc, y);

  doc.save(
    safeFileName(data.empId) + "_" +
    safeFileName(data.name) + "_Appointment_Letter.pdf"
  );

  setMessage("message", "Appointment letter downloaded successfully.", true);
}

function previewOffer() {
  const data = getOfferData();

  if (!validateOffer(data)) return;

  const p1 = $("p1");
  const p2 = $("p2");
  const sections = getOfferSections(data);

  const workLocation = data.location ||
    "the work location assigned by the management";

  if (p1) {
    p1.innerHTML = `
      <div style="padding:25px 17px;font-family:Arial,sans-serif;color:#26363e">
        <h3 style="text-align:center;color:#123b50;font-size:13px">
          LETTER OF APPOINTMENT
        </h3>
        <hr>
        <p><b>Employee Name:</b> ${escapeHTML(data.name)}</p>
        <p><b>Employee ID:</b> ${escapeHTML(data.empId)}</p>
        <p><b>Designation:</b> ${escapeHTML(data.designation)}</p>
        <p><b>Department:</b> ${escapeHTML(data.department)}</p>
        <p><b>Date of Joining:</b> ${dateFmt(data.joining)}</p>
        <p><b>Issue Date:</b> ${dateFmt(data.issue)}</p>
        <p>Dear ${escapeHTML(data.name)},</p>
        <p>We are pleased to offer you the position of
        ${escapeHTML(data.designation)} at ${escapeHTML(COMPANY_NAME)}.</p>
        <p>Your date of joining will be ${dateFmt(data.joining)}.</p>
        <p>Your work location will be ${escapeHTML(workLocation)}.</p>
        <p>We believe that your skills, qualifications and experience
        are suitable for this position. We look forward to your
        contribution and growth with our organisation.</p>
      </div>
    `;
  }

  if (p2) {
    p2.innerHTML = `
      <div style="padding:25px 17px;font-family:Arial,sans-serif;color:#26363e">
        ${sections.map(section => `
          <h4 style="color:#123b50">${escapeHTML(section.title)}</h4>
          ${section.paragraphs.map(p =>
            `<p>${escapeHTML(p)}</p>`
          ).join("")}
        `).join("")}
        <p><b>For ${escapeHTML(COMPANY_NAME)}</b></p>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:18px;margin:14px 0 8px">
          <div style="width:42%">
            <img src="${ASSETS.companySeal}" alt="E-Tunes company artwork" style="display:block;width:100%;height:auto;object-fit:contain">
          </div>
          <div style="width:52%">
            <img src="${ASSETS.signature}" alt="Original authorised signature with Proprietor" style="display:block;width:100%;height:auto;object-fit:contain">
            <p style="margin:7px 0 2px"><b>${escapeHTML(SIGNATORY.name)} – ${escapeHTML(SIGNATORY.label)}</b></p>
            <p style="margin:2px 0">${escapeHTML(SIGNATORY.designation)}</p>
            <p style="margin:2px 0">${escapeHTML(SIGNATORY.company)}</p>
            <p style="margin:2px 0">${escapeHTML(SIGNATORY.email)}</p>
            <p style="margin:2px 0">${escapeHTML(SIGNATORY.phone)}</p>
          </div>
        </div>
      </div>
    `;

    p2.classList.remove("hidden");
    p2.hidden = false;
  }

  if ($("previewBox")) {
    $("previewBox").hidden = false;
    $("previewBox").style.display = "block";
  }

  setMessage("message", "Preview updated.", true);
}

if ($("preview")) {
  $("preview").addEventListener("click", previewOffer);
}

if ($("download")) {
  $("download").addEventListener("click", () => {
    const data = getOfferData();
    if (!validateOffer(data)) return;
    buildOfferPDF(data);
  });
}

/* =========================================================
   OPTIONAL STATIONERY OVERRIDES
   ========================================================= */

if ($("letterhead")) {
  $("letterhead").addEventListener("change", async event => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      pdfState.letterhead = await loadImage(URL.createObjectURL(file));
      setMessage("message", "Letterhead updated for this session.", true);
    } catch (error) {
      setMessage("message", "Could not load the selected letterhead.");
    }
  });
}

if ($("continuation")) {
  $("continuation").addEventListener("change", async event => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      pdfState.continuation = await loadImage(URL.createObjectURL(file));
      setMessage("message", "Continuation page updated for this session.", true);
    } catch (error) {
      setMessage("message", "Could not load the selected continuation page.");
    }
  });
}

/* =========================================================
   SALARY SLIP - E-TUNES EXPERIENCE MANAGEMENT
   ========================================================= */

function getSalaryTotals() {
  const earnings =
    numberVal("basicPay") +
    numberVal("hraPay") +
    numberVal("allowancePay") +
    numberVal("bonusPay");

  const deductions =
    numberVal("pfDeduction") +
    numberVal("taxDeduction") +
    numberVal("otherDeduction");

  return {
    gross: earnings,
    deductions,
    net: earnings - deductions
  };
}

function updateSalaryPreview() {
  const totals = getSalaryTotals();

  if ($("grossPreview")) {
    $("grossPreview").textContent = money(totals.gross);
  }

  if ($("deductionPreview")) {
    $("deductionPreview").textContent = money(totals.deductions);
  }

  if ($("netPreview")) {
    $("netPreview").textContent = money(totals.net);
  }
}

[
  "basicPay",
  "hraPay",
  "allowancePay",
  "bonusPay",
  "pfDeduction",
  "taxDeduction",
  "otherDeduction"
].forEach(id => {
  if ($(id)) {
    $(id).addEventListener("input", updateSalaryPreview);
  }
});

function downloadSalarySlip() {
  const name = val("salaryName");
  const empId = val("salaryEmpId");
  const month = val("salaryMonth");

  if (!name || !empId || !month) {
    setMessage("salaryMessage", "Please enter employee name, employee ID and salary month.");
    return;
  }

  const totals = getSalaryTotals();
  if (totals.net < 0) {
    setMessage("salaryMessage", "Deductions cannot exceed gross earnings.");
    return;
  }

  const doc = getPDF();
  if (!doc) return;

  let y = addPage(doc, true);
  doc.setTextColor(18, 59, 80);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("SALARY SLIP", 105, y, { align: "center" });
  y += 11;

  doc.setFontSize(8.5);
  doc.setTextColor(38, 54, 62);
  addLabelValue(doc, "Employee Name:", name, PAGE.left, y);
  y += 6;
  addLabelValue(doc, "Employee ID:", empId, PAGE.left, y);
  y += 6;
  addLabelValue(doc, "Designation:", val("salaryDesignation"), PAGE.left, y);
  y += 6;
  addLabelValue(doc, "Department:", val("salaryDepartment"), PAGE.left, y);
  y += 6;
  addLabelValue(doc, "Salary Month:", month, PAGE.left, y);
  y += 6;
  addLabelValue(doc, "Issue Date:", dateFmt(val("salaryIssueDate")), PAGE.left, y);
  y += 6;

  function salaryRow(label, amount, bold = false, fill = false) {
    if (fill) {
      doc.setFillColor(239, 246, 247);
      doc.rect(PAGE.left, y - 3.5, PAGE.right - PAGE.left, 7, "F");
    }
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(7.8);
    doc.text(label, PAGE.left + 3, y);
    doc.text(money(amount), PAGE.right - 3, y, { align: "right" });
    y += 7.2;
  }

  y = addHeading(doc, "EARNINGS", y);
  salaryRow("Basic Salary", numberVal("basicPay"));
  salaryRow("HRA", numberVal("hraPay"));
  salaryRow("Other Allowances", numberVal("allowancePay"));
  salaryRow("Bonus / Incentives", numberVal("bonusPay"));
  salaryRow("Gross Earnings", totals.gross, true, true);

  y += 3;
  y = addHeading(doc, "DEDUCTIONS", y);
  salaryRow("Provident Fund", numberVal("pfDeduction"));
  salaryRow("Tax", numberVal("taxDeduction"));
  salaryRow("Other Deductions", numberVal("otherDeduction"));
  salaryRow("Total Deductions", totals.deductions, true, true);

  y += 3;
  y = addHeading(doc, "NET SALARY", y);
  salaryRow("Net Pay", totals.net, true, true);

  y += 2;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.2);
  doc.text("This is a computer-generated salary statement.", PAGE.left, y);
  y += 3;
  addSignatoryBlock(doc, y);

  doc.save(safeFileName(empId) + "_" + safeFileName(name) + "_Salary_Slip.pdf");
  setMessage("salaryMessage", "Salary slip downloaded successfully.", true);
}

if ($("salaryDownload")) {
  $("salaryDownload").addEventListener("click", downloadSalarySlip);
}

/* =========================================================
   EXPERIENCE & RELIEVING LETTER
   E-TUNES EXPERIENCE MANAGEMENT
   ========================================================= */

function downloadExperienceLetter() {
  const name = val("experienceName");
  const empId = val("experienceEmpId");
  const designation = val("experienceDesignation");
  const joining = val("experienceJoining");
  const resignation = val("experienceResignation");
  const lastDay = val("experienceLastDay");
  const issueDate = val("experienceIssueDate");

  if (!name || !designation || !joining || !lastDay) {
    setMessage(
      "experienceMessage",
      "Please enter employee name, designation, joining date and last working date."
    );
    return;
  }

  const doc = getPDF();
  if (!doc) return;

  let y = addPage(doc, true);
  const compactParagraph = (text, options = {}) => addParagraph(doc, text, y, {
    fontSize: 8.8, lineHeight: 4.1, spacing: 1.2, ...options
  });

  doc.setTextColor(18, 59, 80);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12.5);
  doc.text("EXPERIENCE AND RELIEVING LETTER", 105, y, { align: "center" });
  y += 12;

  y = compactParagraph("Date: " + dateFmt(issueDate));
  y = compactParagraph("Employee Name: " + name, { bold: true });
  y = compactParagraph("Designation: " + designation);
  y = compactParagraph("Date of Joining: " + dateFmt(joining));
  if (empId) y = compactParagraph("Employee ID: " + empId);
  y += 2;

  const firstName = name.trim().split(/\s+/)[0];

  y = compactParagraph("Dear " + firstName + ",", {
    bold: true
  });

  y = compactParagraph(
    "This is with reference to your resignation letter dated " +
    dateFmt(resignation || lastDay) +
    ". The management has accepted your resignation.",
  );

  y = compactParagraph(
    "You are hereby relieved from the services of " + COMPANY_NAME +
    " from your position as " + designation +
    ", effective " + dateFmt(lastDay) + ".",
  );

  y = compactParagraph(
    "The team at " + COMPANY_NAME +
    " has no doubt that your skills and professionalism will propel you forward in your future endeavours.",
  );

  y = compactParagraph(
    "Your full and final settlement and clearance formalities will be handled in accordance with company policy and applicable requirements.",
  );

  y = compactParagraph(
    COMPANY_NAME +
    " wishes you all the very best in your future endeavours.",
  );

  y = compactParagraph(
    "Please acknowledge receipt of this letter.",
  );

  y += 4;

  y = compactParagraph("Thanks & Regards,", {
    bold: true
  });

  y += 5;
  addSignatoryBlock(doc, y);

  doc.save(
    safeFileName(empId || name) +
    "_Experience_and_Relieving_Letter.pdf"
  );

  setMessage(
    "experienceMessage",
    "Experience and relieving letter downloaded successfully.",
    true
  );
}

if ($("experienceDownload")) {
  $("experienceDownload").addEventListener("click", downloadExperienceLetter);
}

/* =========================================================
   SEPARATE RELIEVING LETTER
   E-TUNES EXPERIENCE MANAGEMENT
   ========================================================= */

function downloadRelievingLetter() {
  const name = val("relievingName");
  const empId = val("relievingEmpId");
  const designation = val("relievingDesignation");
  const department = val("relievingDepartment");
  const joining = val("relievingJoining");
  const resignation = val("resignationDate");
  const lastDay = val("lastWorkingDate");
  const issueDate = val("relievingIssueDate");
  const remarks = val("relievingRemarks");

  if (!name || !lastDay) {
    setMessage(
      "relievingMessage",
      "Please enter employee name and last working date."
    );
    return;
  }

  const doc = getPDF();
  if (!doc) return;

  let y = addPage(doc, true);

  doc.setTextColor(18, 59, 80);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("RELIEVING LETTER", 105, y, { align: "center" });

  y += 17;

  y = addParagraph(doc, "Date: " + dateFmt(issueDate), y);
  y += 5;

  y = addParagraph(doc, "Dear " + name + ",", y, {
    bold: true
  });

  y = addParagraph(
    doc,
    "This is to confirm that your resignation from " + COMPANY_NAME +
    " has been accepted and that you have been relieved from your duties with effect from " +
    dateFmt(lastDay) + ".",
    y
  );

  if (joining) {
    y = addParagraph(
      doc,
      "Your employment with the organisation commenced on " +
      dateFmt(joining) + ".",
      y
    );
  }

  if (designation || department) {
    y = addParagraph(
      doc,
      "Your last held designation was " +
      (designation || "as recorded") +
      (department ? " in the " + department + " department." : "."),
      y
    );
  }

  if (resignation) {
    y = addParagraph(
      doc,
      "Your resignation was submitted on " + dateFmt(resignation) + ".",
      y
    );
  }

  y = addParagraph(
    doc,
    "We acknowledge your association with " + COMPANY_NAME +
    " and wish you success in your future endeavours.",
    y
  );

  if (remarks) {
    y = addParagraph(doc, "Additional Remarks: " + remarks, y);
  }

  y += 13;

  y = addParagraph(doc, "Thanks & Regards,", y, {
    bold: true
  });

  y += 12;
  addSignatoryBlock(doc, y);

  doc.save(
    safeFileName(empId || name) + "_Relieving_Letter.pdf"
  );

  setMessage("relievingMessage", "Relieving letter downloaded successfully.", true);
}

if ($("relievingDownload")) {
  $("relievingDownload").addEventListener("click", downloadRelievingLetter);
}

/* =========================================================
   INITIALISE
   ========================================================= */

function initialiseApplication() {
  // Start with the login screen visible.
  if ($("loginScreen")) {
    $("loginScreen").hidden = false;
    $("loginScreen").style.display = "";
  }

  if ($("appShell")) {
    $("appShell").hidden = true;
    $("appShell").style.display = "none";
  }

  // Show dashboard as the initial internal view.
  document.querySelectorAll(".view").forEach(view => {
    const isDashboard = view.id === "dashboardView";
    view.hidden = !isDashboard;
    view.style.display = isDashboard ? "block" : "none";
  });

  // The salary slip uses the same fixed authorised signatory.
  if ($("salarySignatory")) {
    $("salarySignatory").value = SIGNATORY.name;
    $("salarySignatory").readOnly = true;
  }

  updateSalaryPreview();
  loadAssets();
}

initialiseApplication();
