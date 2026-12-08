/**
 * Client-side Tesseract.js OCR extractor for UPI payment screenshots
 * (Google Pay, PhonePe, Paytm, BHIM, Banking apps).
 *
 * Rules:
 * - Never fabricates missing fields — returns null when not confidently found.
 * - Never marks payments as verified; extracted fields are sent for manual admin review.
 */

export interface OcrExtractedPayment {
  amount: number | null;
  utr: string | null;
  date: string | null;
  time: string | null;
  payerName: string | null;
  payerUpiId: string | null;
  payeeName: string | null;
  paymentStatus: string | null;
}

export function parseUpiReceiptText(rawText: string): OcrExtractedPayment {
  const text = rawText.replace(/\r/g, '\n');

  // 1. Amount (₹ 5,000.00 / Rs. 8000 / INR 15,000)
  let amount: number | null = null;
  const amountMatches = [
    /(?:₹|Rs\.?|INR)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i,
    /(?:Amount|Paid|Debited|Total)\s*[:\-]?\s*(?:₹|Rs\.?|INR)?\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i,
  ];
  for (const rx of amountMatches) {
    const m = text.match(rx);
    if (m && m[1]) {
      const parsed = Number(m[1].replace(/,/g, ''));
      if (Number.isFinite(parsed) && parsed > 0 && parsed < 100_000_000) {
        amount = Math.round(parsed * 100) / 100;
        break;
      }
    }
  }

  // 2. UTR / UPI Transaction Reference (typically 12-digit number or T... / UPI Ref)
  let utr: string | null = null;
  const utrPatterns = [
    /(?:UTR|UPI\s*Ref(?:erence)?(?:\s*No\.?)?|Ref(?:erence)?\s*(?:No\.?|ID)?|Transaction\s*ID)\s*[:\-#]?\s*([A-Z0-9]{10,24})/i,
    /\b(\d{12})\b/,
  ];
  for (const rx of utrPatterns) {
    const m = text.match(rx);
    if (m && m[1]) {
      utr = m[1].trim();
      break;
    }
  }

  // 3. Date (e.g. 08 Dec 2026, Dec 8, 2026, 08/12/2026, 2026-12-08)
  let date: string | null = null;
  const datePatterns = [
    /\b(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[\s,]+\d{2,4})\b/i,
    /\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{2,4})\b/i,
    /\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b/,
    /\b(\d{4}-\d{2}-\d{2})\b/,
  ];
  for (const rx of datePatterns) {
    const m = text.match(rx);
    if (m && m[1]) {
      date = m[1].trim();
      break;
    }
  }

  // 4. Time (e.g. 10:42 AM, 22:15)
  let time: string | null = null;
  const timeMatch = text.match(/\b(\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM|am|pm)?)\b/);
  if (timeMatch && timeMatch[1]) {
    time = timeMatch[1].trim();
  }

  // 5. UPI IDs (e.g. name@okaxis, 9876543210@ybl)
  const upiMatches = text.match(/\b[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}\b/g);
  const payerUpiId: string | null = upiMatches && upiMatches.length > 0 ? upiMatches[0] : null;

  // 6. Payer & Payee names
  let payeeName: string | null = null;
  const payeeMatch = text.match(/(?:Paid to|To|Sent to|Payee)\s*[:\-]?\s*([A-Za-z][A-Za-z .]{2,45})/i);
  if (payeeMatch && payeeMatch[1]) {
    payeeName = payeeMatch[1].split('\n')[0].trim();
  }

  let payerName: string | null = null;
  const payerMatch = text.match(/(?:From|Paid by|Debited from|Sender)\s*[:\-]?\s*([A-Za-z][A-Za-z .]{2,45})/i);
  if (payerMatch && payerMatch[1]) {
    payerName = payerMatch[1].split('\n')[0].trim();
  }

  // 7. Payment Status
  let paymentStatus: string | null = null;
  if (/completed|successful|success|paid|credited/i.test(text)) {
    paymentStatus = 'Completed / Successful (Unverified)';
  } else if (/pending|processing/i.test(text)) {
    paymentStatus = 'Pending';
  } else if (/failed|declined/i.test(text)) {
    paymentStatus = 'Failed';
  }

  return {
    amount,
    utr,
    date,
    time,
    payerName,
    payerUpiId,
    payeeName,
    paymentStatus,
  };
}

export async function runPaymentScreenshotOcr(
  file: File,
  onProgress?: (pct: number) => void
): Promise<{ extracted: OcrExtractedPayment; rawText: string; isPdf: boolean }> {
  // PDFs cannot be directly OCR'd as raster images without rendering; mark for manual review
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    return {
      isPdf: true,
      rawText: '',
      extracted: {
        amount: null,
        utr: null,
        date: null,
        time: null,
        payerName: null,
        payerUpiId: null,
        payeeName: null,
        paymentStatus: null,
      },
    };
  }

  const Tesseract = await import('tesseract.js');
  const result = await Tesseract.recognize(file, 'eng', {
    logger: (m) => {
      if (m.status === 'recognizing text' && typeof m.progress === 'number' && onProgress) {
        onProgress(Math.round(m.progress * 100));
      }
    },
  });

  const rawText = result.data.text || '';
  return {
    isPdf: false,
    rawText,
    extracted: parseUpiReceiptText(rawText),
  };
}
