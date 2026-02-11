// PaintRequest - Quote Calculator & Receipt

const HST_RATE = 0.13;
const PAINT_SPECS = {
  standard: { price: 24.99, name: 'Standard' },
  premium: { price: 39.99, name: 'Premium' }
};

function calculateQuote(roomWidth, roomLength, paintType) {
  const squareFootage = roomWidth * roomLength;
  const cansNeeded = Math.ceil(squareFootage / 400);
  const spec = PAINT_SPECS[paintType] || PAINT_SPECS.standard;
  const subtotal = spec.price * cansNeeded;
  const taxAmount = subtotal * HST_RATE;
  const total = subtotal + taxAmount;

  return {
    squareFootage,
    cansNeeded,
    unitPrice: spec.price,
    paintTypeName: spec.name,
    subtotal,
    taxAmount,
    total
  };
}

// Form submit handler
document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('quote-form');
  if (!form) return;

  form.addEventListener('submit', function(event) {
    event.preventDefault();

    const customerName = document.getElementById('customer-name').value;
    const customerEmail = document.getElementById('customer-email').value;
    const roomType = document.getElementById('room-type').value;
    const roomWidth = parseFloat(document.getElementById('room-width').value) || 0;
    const roomLength = parseFloat(document.getElementById('room-length').value) || 0;
    const colorBox = document.getElementById('color-box').value;
    const paintType = document.getElementById('paint-type').value;

    const quote = calculateQuote(roomWidth, roomLength, paintType);

    localStorage.setItem('customerName', customerName);
    localStorage.setItem('customerEmail', customerEmail);
    localStorage.setItem('roomType', roomType);
    localStorage.setItem('squareFootage', quote.squareFootage);
    localStorage.setItem('colorBox', colorBox);
    localStorage.setItem('paintCans', quote.cansNeeded);
    localStorage.setItem('paintTypeName', quote.paintTypeName);
    localStorage.setItem('unitPrice', quote.unitPrice);
    localStorage.setItem('subtotal', quote.subtotal.toFixed(2));
    localStorage.setItem('taxAmount', quote.taxAmount.toFixed(2));
    localStorage.setItem('finalPrice', quote.total.toFixed(2));

    window.location.href = 'quote.html';
  });
});

// Live calculation preview on form page
function updateCalculationPreview() {
  const preview = document.getElementById('calculation-preview');
  if (!preview) return;

  const width = parseFloat(document.getElementById('room-width')?.value) || 0;
  const length = parseFloat(document.getElementById('room-length')?.value) || 0;
  const paintType = document.getElementById('paint-type')?.value || 'standard';

  if (width <= 0 || length <= 0) {
    preview.innerHTML = '<p class="calc-placeholder">Enter room dimensions to see estimate</p>';
    return;
  }

  const quote = calculateQuote(width, length, paintType);

  preview.innerHTML = `
    <div class="calc-row">
      <span>${quote.cansNeeded} can(s) × $${quote.unitPrice.toFixed(2)}</span>
      <span>$${quote.subtotal.toFixed(2)}</span>
    </div>
    <div class="calc-row">
      <span>Subtotal</span>
      <span>$${quote.subtotal.toFixed(2)}</span>
    </div>
    <div class="calc-row calc-tax">
      <span>HST (13%)</span>
      <span>$${quote.taxAmount.toFixed(2)}</span>
    </div>
    <div class="calc-row calc-total">
      <span>Total</span>
      <span>$${quote.total.toFixed(2)}</span>
    </div>
  `;
}

// Download receipt as HTML file
function downloadReceipt() {
  const data = {
    customerName: localStorage.getItem('customerName'),
    customerEmail: localStorage.getItem('customerEmail'),
    roomType: localStorage.getItem('roomType'),
    squareFootage: localStorage.getItem('squareFootage'),
    colorBox: localStorage.getItem('colorBox'),
    paintCans: localStorage.getItem('paintCans'),
    paintTypeName: localStorage.getItem('paintTypeName'),
    unitPrice: localStorage.getItem('unitPrice'),
    subtotal: localStorage.getItem('subtotal'),
    taxAmount: localStorage.getItem('taxAmount'),
    finalPrice: localStorage.getItem('finalPrice')
  };

  const date = new Date().toLocaleDateString('en-CA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const receiptHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>PaintRequest Receipt</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, sans-serif; padding: 2rem; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6; }
    h1 { font-size: 1.5rem; margin-bottom: 0.5rem; }
    .subtitle { color: #64748b; font-size: 0.9rem; margin-bottom: 2rem; }
    .section { margin-bottom: 1.5rem; }
    .section-title { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-bottom: 0.5rem; }
    table { width: 100%; border-collapse: collapse; }
    td { padding: 0.5rem 0; border-bottom: 1px solid #e2e8f0; }
    td:first-child { color: #64748b; }
    td:last-child { text-align: right; font-weight: 500; }
    .color-swatch { display: inline-block; width: 24px; height: 24px; border-radius: 4px; border: 1px solid #ccc; vertical-align: middle; margin-left: 0.5rem; }
    .totals { margin-top: 1.5rem; padding: 1rem; background: #f8fafc; border-radius: 8px; }
    .totals td { border: none; padding: 0.4rem 0; }
    .total-row { font-weight: 700; font-size: 1.1rem; }
    .footer { margin-top: 2rem; padding-top: 1rem; border-top: 1px solid #e2e8f0; font-size: 0.8rem; color: #64748b; text-align: center; }
    @media print { body { padding: 1rem; } }
  </style>
</head>
<body>
  <h1>PaintRequest</h1>
  <p class="subtitle">Professional Paint Quotes · Receipt</p>
  <p class="subtitle">${date}</p>

  <div class="section">
    <div class="section-title">Customer Information</div>
    <table>
      <tr><td>Name</td><td>${data.customerName || '—'}</td></tr>
      <tr><td>Email</td><td>${data.customerEmail || '—'}</td></tr>
    </table>
  </div>

  <div class="section">
    <div class="section-title">Order Details</div>
    <table>
      <tr><td>Room / Area</td><td>${data.roomType || '—'}</td></tr>
      <tr><td>Square Footage</td><td>${data.squareFootage || '—'} sq ft</td></tr>
      <tr><td>Paint Type</td><td>${data.paintTypeName || '—'}</td></tr>
      <tr><td>Quantity</td><td>${data.paintCans || '—'} can(s)</td></tr>
      <tr><td>Unit Price</td><td>$${data.unitPrice || '0.00'}</td></tr>
      <tr><td>Color</td><td><span class="color-swatch" style="background-color: ${data.colorBox || '#ddd'}"></span></td></tr>
    </table>
  </div>

  <div class="section">
    <div class="section-title">Payment Summary</div>
    <table class="totals">
      <tr><td>Subtotal</td><td>$${data.subtotal || '0.00'}</td></tr>
      <tr><td>HST (13%)</td><td>$${data.taxAmount || '0.00'}</td></tr>
      <tr class="total-row"><td>Total</td><td>$${data.finalPrice || '0.00'}</td></tr>
    </table>
  </div>

  <div class="footer">
    PaintRequest © Lucas Ghigli · Sheridan College Trafalgar
  </div>
</body>
</html>`;

  const blob = new Blob([receiptHtml], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `PaintRequest-Receipt-${Date.now()}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
