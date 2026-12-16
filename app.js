
const $ = id => document.getElementById(id);
const val = id => $(id).value.trim();

const state = {
  letterhead: null,
  continuation: null
};

const ASSETS = {
  letterhead: 'assets/letterhead.png',
  continuation: 'assets/continuation_page.png'
};

const PAGE = {
  width: 210,
  height: 297,
  left: 21,
  right: 189,
  contentWidth: 168,
  bottom: 278,
  firstPageStart: 70,
  continuationStart: 30
};

function money(n) {
  return 'Rs. ' + Number(n).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function dateFmt(v) {
  if (!v) return '';

  return new Date(v + 'T12:00:00').toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

function getData() {
  const salary = Number(val('salary') || 0);

  return {
    name: val('name'),
    empId: val('empId'),
    designation: val('designation'),
    department: val('department'),
    joining: dateFmt(val('joining')),
    issue: dateFmt(val('issue')),
    salary,
    annualSalary: salary * 12,
    location: val('location'),
    email: val('email'),
    phone: val('phone')
  };
}

function setMessage(message) {
  $('message').textContent = message;
}

function validate(d) {
  const required = [
    ['name', d.name],
    ['empId', d.empId],
    ['designation', d.designation],
    ['department', d.department],
    ['joining', val('joining')],
    ['issue', val('issue')],
    ['location', d.location]
  ];

  const missing = required.find(item => !item[1]);

  if (missing) {
    $(missing[0]).focus();
    throw new Error('Please complete all required employee details.');
  }

  if (!Number.isFinite(d.salary) || d.salary <= 0) {
    $('salary').focus();
    throw new Error('Please enter a valid monthly salary.');
  }
}

// --------------------------------------------------
// STATIONERY IMAGE LOADING
// --------------------------------------------------

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      resolve({
        data: canvas.toDataURL('image/jpeg', 0.95),
        width: img.naturalWidth,
        height: img.naturalHeight
      });
    };

    img.onerror = () => {
      reject(new Error(
        'Could not load ' + url +
        '. Check the filename and assets folder.'
      ));
    };

    img.src = url;
  });
}

async function loadAssets() {
  try {
    state.letterhead = await loadImage(ASSETS.letterhead);
    state.continuation = await loadImage(ASSETS.continuation);

    $('assetStatus').textContent =
      'Page 1 letterhead: loaded ✓ · Continuation artwork: loaded ✓';

    return true;
  } catch (error) {
    $('assetStatus').textContent = error.message;
    return false;
  }
}

// --------------------------------------------------
// APPOINTMENT LETTER CONTENT
// --------------------------------------------------

function getSections(d) {
  return [
    {
      title: '1. Compensation Details',
      content: [
        {
          type: 'paragraph',
          text: 'From the date of joining, your annual Cost to Company (CTC) for this position will be:'
        },
        {
          type: 'highlight',
          text: 'Annual CTC: ' + money(d.annualSalary) +
            ' per annum'
        },
        {
          type: 'highlight',
          text: 'Monthly Salary: ' + money(d.salary) +
            ' per month'
        },
        {
          type: 'paragraph',
          text: "The Company's salary cycle runs from the 1st to the last day of each month. Salary for the completed month will be credited on the 15th of the following month, in accordance with the Company's payroll cycle."
        },
        {
          type: 'paragraph',
          text: 'A medical insurance premium of Rs. 300/- per month will be deducted from your salary, subject to applicable policy terms, applicable law and any required employee authorisation.'
        }
      ]
    },
    {
      title: '2. Employment Terms',
      content: [
        {
          type: 'paragraph',
          text: 'This is a full-time employment position with E-Tunes Experience Management.'
        },
        {
          type: 'paragraph',
          text: 'You will be on a probationary period of one (1) year from your date of joining. During this period, your performance, conduct, attendance, punctuality and adherence to Company policies will be reviewed. Successful completion of the probationary period and confirmation of employment will be subject to satisfactory performance and written confirmation by the Company.'
        },
        {
          type: 'bullet',
          text: 'Working Days: Six days per week'
        },
        {
          type: 'bullet',
          text: 'Working Hours: 10:00 AM to 7:00 PM'
        },
        {
          type: 'bullet',
          text: 'Weekly Off: One rotational weekly off'
        },
        {
          type: 'paragraph',
          text: "Your employment will be governed by the Company's policies, procedures and terms of employment applicable at E-Tunes Experience Management."
        },
        {
          type: 'paragraph',
          text: 'The notice period for resignation is 15 days and is mandatory. Employees are required to serve the complete 15-day notice period unless the Company provides a written waiver or approves an alternative arrangement. If an employee fails to serve the required notice period, the Company may recover or adjust the applicable notice-period amount from amounts payable to the employee, to the extent permitted by applicable law and Company policy.'
        },
        {
          type: 'paragraph',
          text: 'Full and Final settlement and relieving formalities will be processed after completion of the applicable clearance and separation requirements.'
        }
      ]
    },
    {
      title: '3. Documentation & Verification',
      content: [
        {
          type: 'paragraph',
          text: 'Employees are required to submit the below-mentioned documents within one week from the date of joining:'
        },
        {
          type: 'bullet',
          text: 'Passport-size photograph – 1 copy'
        },
        {
          type: 'bullet',
          text: 'Aadhaar Card copy'
        },
        {
          type: 'bullet',
          text: 'PAN Card copy'
        },
        {
          type: 'bullet',
          text: 'Bank account details (first page of passbook or cancelled cheque)'
        },
        {
          type: 'bullet',
          text: "Previous three months' salary slips (if applicable)"
        },
        {
          type: 'bullet',
          text: "Previous three months' salary account statement (if applicable)"
        },
        {
          type: 'bullet',
          text: 'Previous offer letter and experience/relieving letter (if applicable)'
        },
        {
          type: 'bullet',
          text: 'Last qualification mark sheets and certificates'
        },
        {
          type: 'paragraph',
          text: 'Failure to submit the required documents may result in action as per Company policy and applicable law.'
        }
      ]
    },
    {
      title: '4. Dress Code Policy',
      content: [
        {
          type: 'paragraph',
          text: 'Employees are expected to maintain a neat, clean and professional appearance at all times.'
        },
        {
          type: 'subheading',
          text: 'Monday to Thursday – Formal Wear'
        },
        {
          type: 'subheading',
          text: 'Men'
        },
        {
          type: 'bullet',
          text: 'Formal shirts and trousers'
        },
        {
          type: 'bullet',
          text: 'Socks and formal shoes'
        },
        {
          type: 'subheading',
          text: 'Women'
        },
        {
          type: 'bullet',
          text: 'Formal shirts and trousers'
        },
        {
          type: 'bullet',
          text: 'Kurta with formal pants/salwar'
        },
        {
          type: 'bullet',
          text: 'Salwar kameez or saree'
        },
        {
          type: 'bullet',
          text: 'Formal sandals or formal shoes'
        },
        {
          type: 'subheading',
          text: 'Friday to Sunday – Smart Casual Wear'
        },
        {
          type: 'subheading',
          text: 'Men'
        },
        {
          type: 'bullet',
          text: 'Formal or semi-formal attire'
        },
        {
          type: 'bullet',
          text: 'Collared shirts, polo T-shirts or suitable casual shirts'
        },
        {
          type: 'bullet',
          text: 'Full-length trousers or jeans'
        },
        {
          type: 'bullet',
          text: 'Clean sneakers, loafers or appropriate footwear'
        },
        {
          type: 'subheading',
          text: 'Women'
        },
        {
          type: 'bullet',
          text: 'T-shirts with sleeves, tops, kurtas or casual shirts'
        },
        {
          type: 'bullet',
          text: 'Full-length jeans, trousers or skirts without slits'
        },
        {
          type: 'bullet',
          text: 'Sneakers, sandals or appropriate footwear'
        },
        {
          type: 'paragraph',
          text: 'Employees must maintain professional standards suitable for the workplace.'
        }
      ]
    },
    {
      title: '5. Week Off / Leave / Paid Leave Policy',
      content: [
        {
          type: 'bullet',
          text: 'Employees will receive one weekly off after every six working days as per the rotational schedule.'
        },
        {
          type: 'bullet',
          text: 'Leave applications must be submitted in advance for planned leave.'
        },
        {
          type: 'bullet',
          text: 'Uninformed absence will be treated as unpaid leave as per Company policy.'
        },
        {
          type: 'bullet',
          text: 'Unapproved leave will be treated as unpaid leave.'
        },
        {
          type: 'bullet',
          text: 'Weekly offs and holidays cannot be adjusted without management approval.'
        },
        {
          type: 'bullet',
          text: 'Employees working on approved holidays may receive compensatory off as per Company policy.'
        },
        {
          type: 'bullet',
          text: 'Absence on scheduled working holidays will be treated as unpaid leave, subject to applicable law.'
        },
        {
          type: 'bullet',
          text: 'Leave taken immediately before or after holidays/weekly offs may be considered under the Sandwich Leave policy, as applicable.'
        },
        {
          type: 'bullet',
          text: 'Half-day leave or early departure after 5:00 PM is permitted up to two times per month. Additional instances may be treated as full-day unpaid leave as per Company policy.'
        },
        {
          type: 'bullet',
          text: 'Salary revisions will be considered after completion of one year based on performance evaluation and business requirements.'
        },
        {
          type: 'bullet',
          text: 'Paid leave eligibility will be applicable as per Company policy and applicable law after confirmation.'
        },
        {
          type: 'bullet',
          text: 'Relieving letter and experience letter will be processed in accordance with Company policy, completion of the required separation process and applicable law.'
        },
        {
          type: 'bullet',
          text: 'Employees must serve the complete mandatory 15-day notice period upon resignation. Failure to serve the required notice period may result in recovery or adjustment of the applicable amount, subject to applicable law and Company policy.'
        },
        {
          type: 'bullet',
          text: 'Loss of Company Identity Card must be reported immediately. A replacement card may be issued after payment of applicable charges of Rs. 500/-, subject to Company policy.'
        }
      ]
    },
    {
      title: '6. Work Practice Policy',
      content: [
        {
          type: 'paragraph',
          text: 'E-Tunes Experience Management follows a six-day working schedule with rotational weekly offs.'
        },
        {
          type: 'highlight',
          text: 'Working Hours: 10:00 AM to 7:00 PM'
        },
        {
          type: 'paragraph',
          text: 'Public holidays may be modified based on business requirements and management decisions, subject to applicable law.'
        },
        {
          type: 'paragraph',
          text: "The salary cycle will be calculated from the 1st day to the last day of every month. Salary for the completed month will be credited on the 15th of the following month, in accordance with the Company's payroll cycle."
        },
        {
          type: 'paragraph',
          text: 'The Full and Final settlement process will be completed within applicable statutory timelines and after completion of all required clearance procedures.'
        }
      ]
    },
    {
      title: '7. Employee Acceptance',
      content: [
        {
          type: 'paragraph',
          text: 'I acknowledge that I have read, understood and accepted the terms and conditions mentioned in this offer letter and agree to follow the policies and procedures of E-Tunes Experience Management.'
        }
      ]
    }
  ];
}

// --------------------------------------------------
// PDF PAGE MANAGEMENT
// --------------------------------------------------

let pdfState = null;

function addPage(doc, firstPage = false) {
  if (!firstPage) {
    doc.addPage('a4', 'portrait');
  }

  const artwork = firstPage
    ? state.letterhead
    : state.continuation;

  if (!artwork) {
    throw new Error('A stationery image is missing.');
  }

  doc.addImage(
    artwork.data,
    'JPEG',
    0,
    0,
    PAGE.width,
    PAGE.height,
    undefined,
    'FAST'
  );

  pdfState = {
    y: firstPage
      ? PAGE.firstPageStart
      : PAGE.continuationStart,
    firstPage
  };
}

function ensureSpace(doc, requiredHeight) {
  if (pdfState.y + requiredHeight > PAGE.bottom) {
    addPage(doc, false);
  }
}

function writeLines(doc, lines, options = {}) {
  const size = options.size ?? 8.5;
  const leading = options.leading ?? 4.1;
  const bold = options.bold ?? false;
  const x = options.x ?? PAGE.left;
  const width = options.width ?? PAGE.contentWidth;
  const color = options.color ?? [35, 43, 46];
  const after = options.after ?? 1.8;

  doc.setFont('helvetica', bold ? 'bold' : 'normal');
  doc.setFontSize(size);
  doc.setTextColor(...color);

  lines.forEach(line => {
    ensureSpace(doc, leading + 0.5);

    doc.text(line, x, pdfState.y);
    pdfState.y += leading;
  });

  pdfState.y += after;
}

function addParagraph(doc, text, options = {}) {
  const size = options.size ?? 8.5;
  const width = options.width ?? PAGE.contentWidth;

  doc.setFont('helvetica', options.bold ? 'bold' : 'normal');
  doc.setFontSize(size);

  const lines = doc.splitTextToSize(String(text), width);

  writeLines(doc, lines, {
    ...options,
    size
  });
}

function addSectionHeading(doc, text) {
  // Keep each section heading with the beginning of its content.
  ensureSpace(doc, 13);

  writeLines(doc, [text], {
    size: 9.2,
    leading: 4.5,
    bold: true,
    color: [6, 59, 99],
    after: 2.0
  });
}

function addSubheading(doc, text) {
  writeLines(doc, [text], {
    size: 8.5,
    leading: 4.1,
    bold: true,
    color: [25, 55, 65],
    after: 0.8
  });
}

function addBullet(doc, text) {
  const x = PAGE.left + 3;
  const width = PAGE.contentWidth - 4;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);

  const lines = doc.splitTextToSize(text, width - 4);

  lines.forEach((line, index) => {
    ensureSpace(doc, 4.0);

    if (index === 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.4);
      doc.text('•', x, pdfState.y);
    }

    doc.text(line, x + 4, pdfState.y);
    pdfState.y += 3.9;
  });

  pdfState.y += 0.8;
}

function addContentItem(doc, item) {
  switch (item.type) {
    case 'paragraph':
      addParagraph(doc, item.text, {
        size: 8.5,
        leading: 4.1,
        after: 2.0
      });
      break;

    case 'highlight':
      addParagraph(doc, item.text, {
        size: 8.5,
        leading: 4.1,
        bold: true,
        after: 1.5
      });
      break;

    case 'subheading':
      addSubheading(doc, item.text);
      break;

    case 'bullet':
      addBullet(doc, item.text);
      break;
  }
}

// --------------------------------------------------
// EMPLOYEE INFORMATION TABLE
// --------------------------------------------------

function addEmployeeTable(doc, d) {
  const items = [
    ['EMPLOYEE ID', d.empId],
    ['DATE OF JOINING', d.joining],
    ['EMPLOYEE NAME', d.name],
    ['DESIGNATION', d.designation],
    ['DEPARTMENT', d.department],
    ['ISSUE DATE', d.issue]
  ];

  const x = PAGE.left;
  const y = pdfState.y;
  const cw = 84;
  const rh = 9;

  items.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const xx = x + col * cw;
    const yy = y + row * rh;

    doc.setDrawColor(155, 190, 195);
    doc.setLineWidth(0.25);
    doc.rect(xx, yy, cw, rh);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(0, 80, 88);
    doc.text(item[0], xx + 2.5, yy + 3.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(28, 36, 39);

    const lines = doc.splitTextToSize(String(item[1]), cw - 5);

    if (lines.length > 2) {
      throw new Error(
        'An employee detail is too long for the information table.'
      );
    }

    doc.text(lines, xx + 2.5, yy + 7);
  });

  pdfState.y = y + (rh * 3) + 4;
}

// --------------------------------------------------
// ACCEPTANCE AND AUTHORISED SIGNATORY
// --------------------------------------------------

function addAcceptance(doc, d) {
  addSectionHeading(doc, '7. Employee Acceptance');

  addParagraph(
    doc,
    'I acknowledge that I have read, understood and accepted the terms and conditions mentioned in this offer letter and agree to follow the policies and procedures of E-Tunes Experience Management.',
    {
      size: 8.5,
      leading: 4.1,
      after: 5
    }
  );

  addParagraph(
    doc,
    'Employee Signature: __________________________________',
    {
      size: 8.5,
      leading: 4.1,
      after: 1.5
    }
  );

  addParagraph(
    doc,
    'Name: ' + d.name,
    {
      size: 8.5,
      leading: 4.1,
      after: 1.5
    }
  );

  addParagraph(
    doc,
    'Date: __________________________________',
    {
      size: 8.5,
      leading: 4.1,
      after: 6
    }
  );

  ensureSpace(doc, 32);

  addParagraph(
    doc,
    'FOR E-TUNES EXPERIENCE MANAGEMENT',
    {
      size: 8.5,
      leading: 4.2,
      bold: true,
      color: [6, 59, 99],
      after: 5
    }
  );

  addParagraph(
    doc,
    'Aqeeb Shariff',
    {
      size: 9,
      leading: 4.3,
      bold: true,
      after: 1
    }
  );

  addParagraph(
    doc,
    'Human Resources',
    {
      size: 8.2,
      leading: 4,
      after: 1
    }
  );

  if (d.email) {
    addParagraph(doc, d.email, {
      size: 8.2,
      leading: 4,
      after: 1
    });
  }

  if (d.phone) {
    addParagraph(doc, d.phone, {
      size: 8.2,
      leading: 4,
      after: 1
    });
  }
}

// --------------------------------------------------
// BUILD COMPLETE PDF
// --------------------------------------------------

function buildPDF(d) {
  const doc = new window.jspdf.jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
    compress: true
  });

  // PAGE 1: APPOINTMENT INTRODUCTION
  addPage(doc, true);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(6, 59, 99);

  doc.text('LETTER OF APPOINTMENT', 105, pdfState.y, {
    align: 'center'
  });

  pdfState.y += 14;

addEmployeeTable(doc, d);

pdfState.y += 2;

addParagraph(doc, 'Dear ' + d.name + ',', {
  size: 8.7,
  leading: 4.2,
  after: 3
});

  addParagraph(
    doc,
    'We are pleased to offer you the position of ' +
      d.designation +
      ' at E-Tunes Experience Management.',
    {
      size: 8.5,
      leading: 4.1,
      after: 2
    }
  );

  addParagraph(
    doc,
    'Your date of joining will be ' +
      d.joining +
      '. You will report to the appropriate reporting manager of E-Tunes Experience Management. Your work location will be ' +
      d.location +
      '.',
    {
      size: 8.5,
      leading: 4.1,
      after: 2
    }
  );

  addParagraph(
    doc,
    'We believe that your skills, qualifications and experience are suitable for this position, and we look forward to your contribution and growth with our organization.',
    {
      size: 8.5,
      leading: 4.1,
      after: 3
    }
  );

  const sections = getSections(d);

  // Sections 1–7 flow automatically over as many pages as needed.
  sections.forEach(section => {
    if (section.title === '7. Employee Acceptance') {
      addAcceptance(doc, d);
      return;
    }

    addSectionHeading(doc, section.title);

    section.content.forEach(item => {
      addContentItem(doc, item);
    });

    pdfState.y += 1.5;
  });

  return doc;
}

// --------------------------------------------------
// DOWNLOAD
// --------------------------------------------------

async function generate() {
  try {
    if (!window.jspdf?.jsPDF) {
      throw new Error(
        'PDF library could not load. Check your internet connection and refresh.'
      );
    }

    const d = getData();
    validate(d);

    setMessage('Preparing your appointment letter...');

    if (!state.letterhead || !state.continuation) {
      const loaded = await loadAssets();

      if (!loaded) {
        throw new Error(
          'Please check your two stationery images in the assets folder.'
        );
      }
    }

    const doc = buildPDF(d);

    const filename =
      (d.empId + '_' + d.name)
        .replace(/[^a-z0-9_-]+/gi, '_') +
      '_Appointment_Letter.pdf';

    doc.save(filename);

    setMessage(
      'Downloaded successfully: ' +
      filename +
      ' (' + doc.getNumberOfPages() + ' pages)'
    );
  } catch (error) {
    setMessage(error.message);
  }
}

// --------------------------------------------------
// PREVIEW
// --------------------------------------------------

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function preview() {
  try {
    const d = getData();
    validate(d);

    const sections = getSections(d);

    const intro = `
      <h3>LETTER OF APPOINTMENT</h3>
      <p><b>EMPLOYEE ID:</b> ${escapeHTML(d.empId)}</p>
      <p><b>EMPLOYEE NAME:</b> ${escapeHTML(d.name)}</p>
      <p><b>DESIGNATION:</b> ${escapeHTML(d.designation)}</p>
      <p><b>DEPARTMENT:</b> ${escapeHTML(d.department)}</p>
      <p><b>DATE OF JOINING:</b> ${escapeHTML(d.joining)}</p>
      <p><b>ISSUE DATE:</b> ${escapeHTML(d.issue)}</p>
      <hr>
      <p>Dear ${escapeHTML(d.name)},</p>
      <p>We are pleased to offer you the position of <b>${escapeHTML(d.designation)}</b> at E-Tunes Experience Management.</p>
      <p>Your date of joining will be ${escapeHTML(d.joining)}. You will report to the appropriate reporting manager of E-Tunes Experience Management. Your work location will be ${escapeHTML(d.location)}.</p>
      <p>We believe that your skills, qualifications and experience are suitable for this position, and we look forward to your contribution and growth with our organization.</p>
    `;

    const renderSection = section => {
      const items = section.content.map(item => {
        const text = escapeHTML(item.text);

        if (item.type === 'bullet') {
          return `<p>• ${text}</p>`;
        }

        if (item.type === 'subheading') {
          return `<p><b>${text}</b></p>`;
        }

        if (item.type === 'highlight') {
          return `<p><b>${text}</b></p>`;
        }

        return `<p>${text}</p>`;
      }).join('');

      return `<h4>${escapeHTML(section.title)}</h4>${items}`;
    };

    $('p1').innerHTML =
      intro +
      sections.slice(0, 3).map(renderSection).join('');

    $('p2').innerHTML =
      sections.slice(3).map(renderSection).join('') +
      `<h4>Employee Acceptance</h4>
       <p>I acknowledge that I have read, understood and accepted the terms and conditions mentioned in this offer letter and agree to follow the policies and procedures of E-Tunes Experience Management.</p>
       <p>Employee Signature: ______________________________</p>
       <p>Name: ${escapeHTML(d.name)}</p>
       <p>Date: ______________________________</p>
       <p><b>FOR E-TUNES EXPERIENCE MANAGEMENT</b></p>
       <p><b>Aqeeb Shariff</b><br>Human Resources<br>${escapeHTML(d.email)}<br>${escapeHTML(d.phone)}</p>`;

    $('previewBox').hidden = false;
    $('previewBox').scrollIntoView({ behavior: 'smooth' });

    setMessage(
      'Preview prepared. The downloaded PDF will paginate automatically.'
    );
  } catch (error) {
    setMessage(error.message);
  }
}

// --------------------------------------------------
// BUTTON EVENTS
// --------------------------------------------------

$('preview').addEventListener('click', preview);
$('download').addEventListener('click', generate);

// --------------------------------------------------
// OPTIONAL STATIONERY UPLOAD OVERRIDE
// --------------------------------------------------

['letterhead', 'continuation'].forEach(id => {
  $(id).addEventListener('change', async event => {
    const file = event.target.files[0];

    if (!file) return;

    try {
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      state[id] = {
        data,
        width: 0,
        height: 0
      };

      $('assetStatus').textContent =
        'Custom stationery artwork loaded for this session.';
    } catch {
      setMessage('Unable to read the selected image.');
    }
  });
});

// Load the default artwork when the website opens.
loadAssets();
