import { jsPDF } from 'jspdf';

interface Tier2InvoiceParams {
  tierAdvancePaidId: string | null;
  tierFinalPaidId: string | null;
}

const INDUS_EMBLEM_SVG = `<svg viewBox="0 0 100 150" fill="none" xmlns="http://www.w3.org/2000/svg" width="120" height="180">
  <rect width="100" height="150" rx="8" fill="#007a3e"/>
  <path d="M50 10 L50 45 L48 44 L49 35 L47 34 L48 24 L46 23 L47 13 Z" fill="#ffffff"/>
  <path d="M48 40 L52 38" stroke="#007a3e" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M47 32 L51 30" stroke="#007a3e" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M48 24 L51 22" stroke="#007a3e" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M48 16 L51 14" stroke="#007a3e" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M50 45 C53 45, 58 50, 68 50 C75 50, 85 50, 88 52 C90 53, 90 58, 88 59 L84 59 L84 62 L88 62 C89 62, 89 64, 88 64 L84 64 C72 65, 68 70, 60 75 C56 78, 54 84, 56 90 C58 96, 68 104, 69 105 C63 105, 59 108, 57 113 C54 120, 52 125, 48 128 C45 130, 41 123, 40 120 C39 118, 38 122, 36 125 C34 128, 32 122, 33 118 C32 117, 30 119, 28 121 C26 123, 22 122, 23 118 C24 114, 28 111, 29 108 C30 105, 26 109, 21 112 C18 114, 16 112, 17 109 C18 105, 23 102, 27 98 C29 96, 26 98, 22 101 C19 104, 16 102, 17 99 C18 95, 24 92, 32 87 C37 84, 30 87, 24 91 C21 93, 19 90, 21 87 C24 82, 34 77, 43 76 C47 75, 42 74, 39 74 C36 74, 39 71, 41 70 C44 68, 48 64, 48 58 C48 52, 45 49, 50 45 Z" fill="#ffffff"/>
  <circle cx="58" cy="57" r="2.5" fill="#007a3e"/>
  <path d="M48 58 Q43 65 47 76" stroke="#007a3e" stroke-width="2" stroke-linecap="round" fill="none"/>
  <path d="M46 64 Q41 71 45 80" stroke="#007a3e" stroke-width="2.5" stroke-linecap="round" fill="none"/>
</svg>`;

function svgToPngDataUrl(svg: string, width: number, height: number): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/png');
        URL.revokeObjectURL(url);
        resolve(dataUrl);
      } catch {
        URL.revokeObjectURL(url);
        resolve(null);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

function remoteImageToPngDataUrl(src: string, width: number, height: number): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 2500);
    img.onload = () => {
      clearTimeout(timer);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

export async function downloadTier2InvoicePdf({
  tierAdvancePaidId,
  tierFinalPaidId,
}: Tier2InvoiceParams): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 12;
  const contentX = margin + 6;
  const contentWidth = pageWidth - (margin + 6) * 2; // 174mm

  // Outer & inner decorative borders
  doc.setDrawColor(0, 122, 62);
  doc.setLineWidth(0.9);
  doc.rect(margin, margin, pageWidth - margin * 2, pageHeight - margin * 2);

  doc.setDrawColor(209, 250, 229);
  doc.setLineWidth(0.35);
  doc.rect(margin + 2, margin + 2, pageWidth - (margin + 2) * 2, pageHeight - (margin + 2) * 2);

  // Subtle center watermark
  doc.setTextColor(238, 247, 242);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(88);
  doc.text('IL', pageWidth / 2, pageHeight / 2 + 12, { align: 'center' });

  // Load logos in parallel
  const [indusLogoPng, govEmblemPng] = await Promise.all([
    svgToPngDataUrl(INDUS_EMBLEM_SVG, 120, 180),
    remoteImageToPngDataUrl('https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg', 120, 160),
  ]);

  let y = margin + 10;

  // Header Left: Indus Logo + Branding
  if (indusLogoPng) {
    doc.addImage(indusLogoPng, 'PNG', contentX, y, 9, 13.5);
  } else {
    doc.setFillColor(0, 122, 62);
    doc.roundedRect(contentX, y, 9, 13.5, 1, 1, 'F');
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(0, 122, 62);
  doc.text('INDUS LIMITED', contentX + 11.5, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(100, 116, 139);
  doc.text('OPERATOR NETWORK', contentX + 11.5, y + 10.5);

  // Divider line between company logo and govt emblem
  const divX = contentX + 51;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.35);
  doc.line(divX, y + 1, divX, y + 12.5);

  // Header Middle: Government of India Emblem + Text
  const govX = divX + 4;
  if (govEmblemPng) {
    doc.addImage(govEmblemPng, 'PNG', govX, y + 0.5, 8.5, 11.5);
  } else {
    doc.setDrawColor(232, 122, 21);
    doc.setFillColor(255, 247, 237);
    doc.roundedRect(govX, y + 1, 8.5, 11, 1.5, 1.5, 'FD');
    doc.setFontSize(6);
    doc.setTextColor(180, 83, 9);
    doc.text('GOI', govX + 4.25, y + 7.5, { align: 'center' });
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  doc.text('Government of India', govX + 10.5, y + 5.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(232, 122, 21);
  doc.text('WEST BENGAL STATE AUTHORITY', govX + 10.5, y + 10);

  // Header Right: Paid Badge + Invoice Metadata
  const rightX = pageWidth - margin - 6;
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.setLineWidth(0.3);
  doc.roundedRect(rightX - 38, y - 0.5, 38, 5.5, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(6, 95, 70);
  doc.text('PAID IN FULL - CLEARED', rightX - 19, y + 3.2, { align: 'center' });

  doc.setFont('courier', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text('INV-IL-2026-WB-7983', rightX, y + 9, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Date: 02 November 2026', rightX, y + 13, { align: 'right' });

  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text('GSTIN: 19AAACI2284M1Z2  |  CIN: L64201WB2006PLC111111', rightX, y + 16.5, { align: 'right' });

  // Header bottom border
  y += 19.5;
  doc.setDrawColor(0, 122, 62);
  doc.setLineWidth(0.6);
  doc.line(contentX, y, rightX, y);

  // Subtitle Banner
  y += 4;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.roundedRect(contentX, y, contentWidth, 8, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(0, 122, 62);
  doc.text('OFFICIAL COMMERCIAL TAX & CONTRACT SETTLEMENT INVOICE', contentX + 3, y + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(71, 85, 105);
  doc.text('Tier 2 RSPD Protocol | Commercial Taxes WB', rightX - 3, y + 5, { align: 'right' });

  // Two-column Info Grid
  y += 12;
  const colGap = 5;
  const boxWidth = (contentWidth - colGap) / 2;
  const boxHeight = 28;

  // Left Box: Operator
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(contentX, y, boxWidth, boxHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('OPERATOR / ACCOUNT HOLDER', contentX + 4, y + 5.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Milan Biswas', contentX + 4, y + 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('Account ID: Indus@Milan@2026', contentX + 4, y + 16);
  doc.text('CKYC No: 7998643-233976  |  DOB: 02/01/1984', contentX + 4, y + 20.5);
  doc.text('Branch: Bangaon, North 24 Parganas, WB', contentX + 4, y + 25);

  // Right Box: Contract
  const rightBoxX = contentX + boxWidth + colGap;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(rightBoxX, y, boxWidth, boxHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('CONTRACT SPECIFICATION', rightBoxX + 4, y + 5.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Tier 2 Protocol (New RSPD)', rightBoxX + 4, y + 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('Tenure: 5 to 10 Years Validity', rightBoxX + 4, y + 16);
  doc.text('Tracking Code: IL-UPG-7983-2026-WB', rightBoxX + 4, y + 20.5);
  doc.text('Status: Activated & Fully Settled (Rs. 0 Liability)', rightBoxX + 4, y + 25);

  // Ledger Table
  y += boxHeight + 7;
  const col1X = contentX + 3;
  const col2X = contentX + 66;
  const col3X = contentX + 124;
  const col4X = rightX - 3;

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(contentX, y, contentWidth, 8, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.35);
  doc.line(contentX, y + 8, rightX, y + 8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(71, 85, 105);
  doc.text('DESCRIPTION', col1X, y + 5.2);
  doc.text('METHOD / REFERENCE', col2X, y + 5.2);
  doc.text('DATE', col3X, y + 5.2);
  doc.text('AMOUNT (INR)', col4X, y + 5.2, { align: 'right' });

  y += 8;

  const advanceRef = tierAdvancePaidId || 'UPI/629841059284/YESB';
  const finalRef = tierFinalPaidId || 'NEFT/SBIN0000042/849201948102';

  const rows: Array<{
    desc: string;
    ref: string;
    date: string;
    amount: string;
    descColor: [number, number, number];
    amountColor: [number, number, number];
    bold?: boolean;
    bg?: [number, number, number];
  }> = [
    {
      desc: 'Tier 2 Agreement Gross Protocol Fee',
      ref: 'RSPD 5-10 Yrs Institutional Term',
      date: '21-10-2026',
      amount: 'Rs. 2,70,000.00',
      descColor: [15, 23, 42],
      amountColor: [15, 23, 42],
      bold: true,
    },
    {
      desc: 'Less: Paid Baseline Credit (Tier 3)',
      ref: 'Auto-Credited Deposit',
      date: '21-10-2026',
      amount: '- Rs. 1,40,000.00',
      descColor: [4, 120, 87],
      amountColor: [4, 120, 87],
    },
    {
      desc: 'Less: Preliminary Bidding Deposit Credit',
      ref: 'Verified Credit Deduction',
      date: '21-10-2026',
      amount: '- Rs. 13,000.00',
      descColor: [4, 120, 87],
      amountColor: [4, 120, 87],
    },
    {
      desc: 'Net Payable Contract Balance',
      ref: '2-Part Installment Term',
      date: '21-10-2026',
      amount: 'Rs. 1,17,000.00',
      descColor: [15, 23, 42],
      amountColor: [15, 23, 42],
      bold: true,
      bg: [248, 250, 252],
    },
    {
      desc: 'Part 1: Advance Activation Payment',
      ref: `Online (${advanceRef})`,
      date: '21-10-2026',
      amount: 'Rs. 17,000.00 (PAID)',
      descColor: [15, 23, 42],
      amountColor: [4, 120, 87],
      bold: true,
    },
    {
      desc: 'Part 2: Remaining Settlement Payment',
      ref: `NEFT (${finalRef})`,
      date: '02-11-2026',
      amount: 'Rs. 1,00,000.00 (PAID)',
      descColor: [15, 23, 42],
      amountColor: [4, 120, 87],
      bold: true,
    },
  ];

  const rowHeight = 10.5;
  for (const row of rows) {
    if (row.bg) {
      doc.setFillColor(...row.bg);
      doc.rect(contentX, y, contentWidth, rowHeight, 'F');
    }

    doc.setFont('helvetica', row.bold ? 'bold' : 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...row.descColor);
    doc.text(row.desc, col1X, y + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(71, 85, 105);
    doc.text(row.ref, col2X, y + 6.5, { maxWidth: 55 });

    doc.setFont('courier', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(row.date, col3X, y + 6.5);

    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...row.amountColor);
    doc.text(row.amount, col4X, y + 6.5, { align: 'right' });

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.25);
    doc.line(contentX, y + rowHeight, rightX, y + rowHeight);
    y += rowHeight;
  }

  // Total Net Settled Row
  doc.setFillColor(236, 253, 245);
  doc.rect(contentX, y, contentWidth, 10.5, 'F');
  doc.setDrawColor(16, 185, 129);
  doc.setLineWidth(0.6);
  doc.line(contentX, y, rightX, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(6, 95, 70);
  doc.text('TOTAL NET AMOUNT SETTLED (100% Cleared)', col1X, y + 6.8);

  doc.setFont('courier', 'bold');
  doc.setFontSize(10);
  doc.text('Rs. 1,17,000.00', col4X, y + 6.8, { align: 'right' });
  y += 10.5;

  // Outstanding Balance Due Row
  doc.setFillColor(248, 250, 252);
  doc.rect(contentX, y, contentWidth, 8.5, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(contentX, y, rightX, y);
  doc.line(contentX, y + 8.5, rightX, y + 8.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('OUTSTANDING BALANCE DUE', col1X, y + 5.5);

  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(4, 120, 87);
  doc.text('Rs. 0.00 (NIL DUE - SETTLED)', col4X, y + 5.5, { align: 'right' });
  y += 14;

  // Official Certification Box
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.setLineWidth(0.35);
  doc.roundedRect(contentX, y, contentWidth, 17, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(6, 95, 70);
  const certText =
    'OFFICIAL CERTIFICATION: This tax invoice is certified by Indus Limited Corporate Treasury and Directorate of Commercial Taxes, West Bengal. All contractual considerations totaling Rs. 1,17,000 have been cleared in full, formalizing the Tier 2 RSPD Protocol. Operator holds nil outstanding liability.';
  const splitCert = doc.splitTextToSize(certText, contentWidth - 8);
  doc.text(splitCert, contentX + 4, y + 5.8);
  y += 23;

  // Footer Divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.35);
  doc.line(contentX, y, rightX, y);
  y += 6;

  // Footer Left: QR-style icon + Blockchain Hash
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(contentX, y, 11, 11, 1, 1, 'FD');
  doc.setDrawColor(0, 122, 62);
  doc.setLineWidth(0.45);
  doc.rect(contentX + 2, y + 2, 2.5, 2.5);
  doc.rect(contentX + 6.5, y + 2, 2.5, 2.5);
  doc.rect(contentX + 2, y + 6.5, 2.5, 2.5);
  doc.line(contentX + 6.5, y + 6.5, contentX + 9, y + 9);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  doc.text('Ledger Blockchain Audit', contentX + 14, y + 3.2);

  doc.setFont('courier', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text('IL-LEDGER-HASH-7983-WB-2026-SBI-NEFT-849201948102', contentX + 14, y + 6.8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(4, 120, 87);
  doc.text('SBI Bangaon NEFT Verified', contentX + 14, y + 10.5);

  // Footer Right: Authorized Signatures
  const sig2X = rightX - 20;
  const sig1X = rightX - 60;

  doc.setFont('times', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(0, 122, 62);
  doc.text('Dr. Sarah H. Lin', sig1X, y + 5, { align: 'center' });
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.25);
  doc.line(sig1X - 16, y + 6.8, sig1X + 16, y + 6.8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6);
  doc.setTextColor(100, 116, 139);
  doc.text('REGISTRAR GENERAL, INDUS LIMITED', sig1X, y + 10.2, { align: 'center' });

  doc.setFont('times', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(6, 95, 70);
  doc.text('P. K. Ghosh', sig2X, y + 5, { align: 'center' });
  doc.setDrawColor(148, 163, 184);
  doc.line(sig2X - 16, y + 6.8, sig2X + 16, y + 6.8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6);
  doc.setTextColor(100, 116, 139);
  doc.text('COMMERCIAL TAXES WB', sig2X, y + 10.2, { align: 'center' });

  // Direct PDF file download
  doc.save('Invoice_Tier2_Milan_Biswas_INV-IL-2026-WB-7983.pdf');
}

interface GovernmentStakeParams {
  partnerName: string;
  partnerId: string;
}

export async function downloadGovernmentStakePdf({
  partnerName,
  partnerId,
}: GovernmentStakeParams): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;
  const contentX = margin + 6;
  const rightX = pageWidth - margin - 6;
  const contentWidth = rightX - contentX;

  // Double border
  doc.setDrawColor(0, 122, 62);
  doc.setLineWidth(0.9);
  doc.rect(margin, margin, pageWidth - margin * 2, pageHeight - margin * 2);

  doc.setDrawColor(209, 250, 229);
  doc.setLineWidth(0.35);
  doc.rect(margin + 2, margin + 2, pageWidth - (margin + 2) * 2, pageHeight - (margin + 2) * 2);

  // Subtle watermark
  doc.setTextColor(238, 247, 242);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(82);
  doc.text('CERTIFIED', pageWidth / 2, pageHeight / 2 + 12, { align: 'center' });

  const [indusLogoPng, govEmblemPng] = await Promise.all([
    svgToPngDataUrl(INDUS_EMBLEM_SVG, 120, 180),
    remoteImageToPngDataUrl('https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg', 120, 160),
  ]);

  let y = margin + 10;

  // Header Left: Indus Logo + Govt Emblem
  if (indusLogoPng) {
    doc.addImage(indusLogoPng, 'PNG', contentX, y, 9, 13.5);
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(0, 122, 62);
  doc.text('INDUS LIMITED', contentX + 11.5, y + 6);
  doc.setFontSize(6.8);
  doc.setTextColor(100, 116, 139);
  doc.text('OPERATOR NETWORK', contentX + 11.5, y + 10.5);

  const divX = contentX + 51;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.35);
  doc.line(divX, y + 1, divX, y + 12.5);

  const govX = divX + 4;
  if (govEmblemPng) {
    doc.addImage(govEmblemPng, 'PNG', govX, y + 0.5, 8.5, 11.5);
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  doc.text('Government of India', govX + 10.5, y + 5.5);
  doc.setFontSize(7);
  doc.setTextColor(232, 122, 21);
  doc.text('WEST BENGAL STATE AUTHORITY', govX + 10.5, y + 10);

  // Header Right: Certified Badge
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.setLineWidth(0.3);
  doc.roundedRect(rightX - 42, y - 0.5, 42, 6, 2.5, 2.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(6, 95, 70);
  doc.text('CERTIFIED • LEGALLY BINDING', rightX - 21, y + 3.5, { align: 'center' });

  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text(`ID: ${partnerId}`, rightX, y + 10, { align: 'right' });

  y += 19;
  doc.setDrawColor(0, 122, 62);
  doc.setLineWidth(0.6);
  doc.line(contentX, y, rightX, y);

  // Title Banner
  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('Government Stake IN', contentX, y);

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Certified Statutory Covenant • Executed under the Indian Contract Act & State Licensing Regulations', contentX, y);

  // Two-column Covenant Cards
  y += 10;
  const colGap = 5;
  const boxWidth = (contentWidth - colGap) / 2;
  const boxHeight = 56;

  // Left: Indus Limited
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(contentX, y, boxWidth, boxHeight, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(0, 122, 62);
  doc.text('Indus Limited (Operating Entity)', contentX + 4, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const indusBody = doc.splitTextToSize(
    'Responsible for financing the Rs. 7,00,00,000 capital expenditure, delivering heavy engineering works, deploying certified commercial kitchen infrastructure, procuring acoustic insulation systems, and executing structural stability certifications.',
    boxWidth - 8
  );
  doc.text(indusBody, contentX + 4, y + 14);

  // Right: Agreement Holder
  const rightBoxX = contentX + boxWidth + colGap;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(rightBoxX, y, boxWidth, boxHeight, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(0, 122, 62);
  doc.text(`${partnerName} (Agreement Holder)`, rightBoxX + 4, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const holderBody = doc.splitTextToSize(
    'Covenants to uphold all state government mandates, maintain verified identity credentials (Aadhaar, PAN, Voter ID), attend official excise verification interviews, coordinate with local municipal bodies, and co-sign statutory revenue filings.',
    boxWidth - 8
  );
  doc.text(holderBody, rightBoxX + 4, y + 14);

  // Strict Compliance Rule Box
  y += boxHeight + 8;
  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(252, 211, 77);
  doc.roundedRect(contentX, y, contentWidth, 20, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(146, 64, 14);
  const ruleText = doc.splitTextToSize(
    'STRICT COMPLIANCE RULE: Neither entity may deviate from government licensing guidelines. Any non-compliance halts project commissioning immediately until state rectification notices are formally satisfied.',
    contentWidth - 8
  );
  doc.text(ruleText, contentX + 4, y + 7);

  // Official Certification Box
  y += 28;
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(contentX, y, contentWidth, 18, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(6, 95, 70);
  const certText = doc.splitTextToSize(
    `CERTIFIED RECORD: This Government Stake IN document is officially certified by Indus Limited Corporate Treasury and West Bengal State Authority for Agreement Holder ${partnerName} (ID: ${partnerId}).`,
    contentWidth - 8
  );
  doc.text(certText, contentX + 4, y + 6.5);

  // Signatures
  y += 32;
  doc.setDrawColor(226, 232, 240);
  doc.line(contentX, y, rightX, y);
  y += 8;

  const sig2X = rightX - 24;
  const sig1X = rightX - 72;

  doc.setFont('times', 'italic');
  doc.setFontSize(11);
  doc.setTextColor(0, 122, 62);
  doc.text('Dr. Sarah H. Lin', sig1X, y + 4, { align: 'center' });
  doc.setDrawColor(148, 163, 184);
  doc.line(sig1X - 18, y + 6, sig1X + 18, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text('REGISTRAR GENERAL, INDUS LIMITED', sig1X, y + 10, { align: 'center' });

  doc.setFont('times', 'italic');
  doc.setFontSize(11);
  doc.setTextColor(6, 95, 70);
  doc.text('P. K. Ghosh', sig2X, y + 4, { align: 'center' });
  doc.setDrawColor(148, 163, 184);
  doc.line(sig2X - 18, y + 6, sig2X + 18, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text('COMMERCIAL TAXES WB', sig2X, y + 10, { align: 'center' });

  doc.save(`Government_Stake_IN_Certified_${partnerId.replace(/\//g, '-')}.pdf`);
}

interface NocCertificateParams {
  operatorName?: string;
  accountId?: string;
  licenseId?: string;
  ckycNo?: string;
  trackingCode?: string;
  totalSettled?: string;
}

export async function downloadNocCertificatePdf({
  operatorName = 'Milan Biswas',
  accountId = 'Indus@Milan@2026',
  licenseId = 'WB27/0428/7983/2026',
  ckycNo = '7998643-233976',
  trackingCode = 'IL-UPG-7983-2026-WB',
  totalSettled = 'Rs. 3,73,500.00',
}: NocCertificateParams = {}): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;
  const contentX = margin + 6;
  const contentWidth = pageWidth - (margin + 6) * 2;
  const rightX = pageWidth - margin - 6;

  // Outer & inner decorative borders
  doc.setDrawColor(0, 122, 62);
  doc.setLineWidth(0.9);
  doc.rect(margin, margin, pageWidth - margin * 2, pageHeight - margin * 2);

  doc.setDrawColor(209, 250, 229);
  doc.setLineWidth(0.35);
  doc.rect(margin + 2, margin + 2, pageWidth - (margin + 2) * 2, pageHeight - (margin + 2) * 2);

  // Subtle center watermark
  doc.setTextColor(238, 247, 242);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(76);
  doc.text('NOC', pageWidth / 2, pageHeight / 2 + 12, { align: 'center' });

  const [indusLogoPng, govEmblemPng] = await Promise.all([
    svgToPngDataUrl(INDUS_EMBLEM_SVG, 120, 180),
    remoteImageToPngDataUrl('https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg', 120, 160),
  ]);

  let y = margin + 10;

  // Header Left: Indus Logo + Branding
  if (indusLogoPng) {
    doc.addImage(indusLogoPng, 'PNG', contentX, y, 9, 13.5);
  } else {
    doc.setFillColor(0, 122, 62);
    doc.roundedRect(contentX, y, 9, 13.5, 1, 1, 'F');
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(0, 122, 62);
  doc.text('INDUS LIMITED', contentX + 11.5, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(100, 116, 139);
  doc.text('CORPORATE TREASURY & COMPLIANCE', contentX + 11.5, y + 10.5);

  // Divider
  const divX = contentX + 56;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.35);
  doc.line(divX, y + 1, divX, y + 12.5);

  // Header Middle: Government of India Emblem + Text
  const govX = divX + 4;
  if (govEmblemPng) {
    doc.addImage(govEmblemPng, 'PNG', govX, y + 0.5, 8.5, 11.5);
  } else {
    doc.setDrawColor(232, 122, 21);
    doc.setFillColor(255, 247, 237);
    doc.roundedRect(govX, y + 1, 8.5, 11, 1.5, 1.5, 'FD');
    doc.setFontSize(6);
    doc.setTextColor(180, 83, 9);
    doc.text('GOI', govX + 4.25, y + 7.5, { align: 'center' });
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  doc.text('Government of India', govX + 10.5, y + 5.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(232, 122, 21);
  doc.text('WEST BENGAL STATE AUTHORITY', govX + 10.5, y + 10);

  // Header Right: Cleared Badge
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.setLineWidth(0.3);
  doc.roundedRect(rightX - 42, y - 0.5, 42, 5.5, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(6, 95, 70);
  doc.text('ZERO DUES • NOC ISSUED', rightX - 21, y + 3.2, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(100, 116, 139);
  doc.text('NOC Ref: NOC-IL-2026-WB-7983', rightX, y + 9.5, { align: 'right' });
  doc.text('Issue Date: 02 Nov 2026', rightX, y + 13.5, { align: 'right' });

  // Title Banner
  y += 22;
  doc.setDrawColor(0, 122, 62);
  doc.setLineWidth(0.5);
  doc.line(contentX, y, rightX, y);

  y += 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(15, 23, 42);
  doc.text('NO OBJECTION CERTIFICATE (NOC)', pageWidth / 2, y, { align: 'center' });

  y += 5.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(0, 122, 62);
  doc.text('FINANCIAL CLEARANCE, ACCOUNT SETTLEMENT & OPERATIONAL AUTHORIZATION', pageWidth / 2, y, { align: 'center' });

  // Metadata Box
  y += 9;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.35);
  doc.roundedRect(contentX, y, contentWidth, 34, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(0, 122, 62);
  doc.text('CERTIFIED ACCOUNT & LICENSE PARTICULARS', contentX + 4, y + 6.5);

  const col2X = contentX + contentWidth / 2 + 2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);

  doc.text(`Operator Name: ${operatorName}`, contentX + 4, y + 13.5);
  doc.text(`Operator Account ID: ${accountId}`, contentX + 4, y + 19.5);
  doc.text(`CKYC Registration: ${ckycNo}`, contentX + 4, y + 25.5);
  doc.text(`Operating Location: Bangaon, North 24 Parganas, WB`, contentX + 4, y + 31.5);

  doc.text(`License Number: ${licenseId}`, col2X, y + 13.5);
  doc.text(`Contract Tier: Tier 2 (RSPD Protocol)`, col2X, y + 19.5);
  doc.text(`Tracking Code: ${trackingCode}`, col2X, y + 25.5);
  doc.text(`Total Verified Settled: ${totalSettled}`, col2X, y + 31.5);

  // Main NOC Declaration Body
  y += 44;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('TO WHOMSOEVER IT MAY CONCERN', contentX, y);

  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  const para1 = doc.splitTextToSize(
    `This is to officially certify that ${operatorName} (Operator Account ID: ${accountId}, CKYC No: ${ckycNo}), authorized holder of License No. ${licenseId} under the Tier 2 RSPD Protocol (Tracking Code: ${trackingCode}), has duly remitted and settled 100% of all contractual, statutory, regulatory, and upgrade obligations totaling ${totalSettled} across 10 verified treasury transactions.`,
    contentWidth
  );
  doc.text(para1, contentX, y);

  y += para1.length * 4.8 + 5;
  const para2 = doc.splitTextToSize(
    'Indus Limited Corporate Treasury and the Directorate of Commercial Operations confirm that there are ZERO outstanding dues, ZERO pending financial liabilities, and ZERO unresolved compliance holds against the aforementioned operator account. All recurring monthly operational expenditures under Tier 2 are 100% company-funded.',
    contentWidth
  );
  doc.text(para2, contentX, y);

  y += para2.length * 4.8 + 5;
  const para3 = doc.splitTextToSize(
    'Accordingly, Indus Limited hereby grants this formal No Objection Certificate (NOC) for all statutory licensing, commercial operations, bank verification, and West Bengal State Authority regulatory purposes.',
    contentWidth
  );
  doc.text(para3, contentX, y);

  // Clearance Summary Box
  y += para3.length * 4.8 + 8;
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(contentX, y, contentWidth, 24, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(6, 95, 70);
  doc.text('TREASURY CLEARANCE CONFIRMATION', contentX + 4, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(6, 78, 59);
  doc.text(`• Total Settled Amount: ${totalSettled} (10 Verified Transactions)`, contentX + 4, y + 13.5);
  doc.text('• Outstanding Operator Balance: Rs. 0.00 (Nil Due • Fully Reconciled)', contentX + 4, y + 19);

  // Signatures
  y += 42;
  doc.setDrawColor(226, 232, 240);
  doc.line(contentX, y, rightX, y);
  y += 10;

  const sig1X = contentX + 32;
  const sig2X = rightX - 32;

  doc.setFont('times', 'italic');
  doc.setFontSize(12);
  doc.setTextColor(0, 122, 62);
  doc.text('Dr. Sarah H. Lin', sig1X, y + 4, { align: 'center' });
  doc.setDrawColor(148, 163, 184);
  doc.line(sig1X - 22, y + 6, sig1X + 22, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('REGISTRAR GENERAL, INDUS LIMITED', sig1X, y + 10.5, { align: 'center' });

  doc.setFont('times', 'italic');
  doc.setFontSize(12);
  doc.setTextColor(6, 95, 70);
  doc.text('P. K. Ghosh', sig2X, y + 4, { align: 'center' });
  doc.setDrawColor(148, 163, 184);
  doc.line(sig2X - 22, y + 6, sig2X + 22, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('AUTHORISED SIGNATORY • WB AUTHORITY', sig2X, y + 10.5, { align: 'center' });

  // Footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'This is an electronically generated No Objection Certificate (NOC) verified by Indus Limited Corporate Treasury.',
    pageWidth / 2,
    pageHeight - margin - 6,
    { align: 'center' }
  );

  doc.save(`Indus_Limited_NOC_Certificate_${licenseId.replace(/\//g, '-')}.pdf`);
}
