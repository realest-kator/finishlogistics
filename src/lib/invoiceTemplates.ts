import type { Consignment, InvoiceDetails } from './types'
import { siteConfig } from '@/config/site'

function esc(s: string | undefined | null): string {
  if (!s) return ''
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export function getFinishExpressInvoiceHtml(consignment: Consignment, invoice: InvoiceDetails): string {
  const { sender, receiver, packages } = consignment
  const charges = invoice.charges || { shipping: 120, fuel: 18, vatRate: 21, other: 0 }
  
  const totalWeight = consignment.packages.reduce((sum, p) => sum + (p.weight || 0), 0)
  const totalItems = consignment.packages.length
  
  const subtotal = Number(charges.shipping) + Number(charges.other) + Number(charges.fuel)
  const vatAmount = Math.round((subtotal * (charges.vatRate / 100)) * 100) / 100
  const totalAmount = Math.round((subtotal + vatAmount) * 100) / 100

  const invoiceDateStr = new Date(invoice.invoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })
  const paymentDueDateStr = invoice.paymentDueDate 
    ? new Date(invoice.paymentDueDate).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })
    : new Date(new Date(invoice.invoiceDate).getTime() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })

  const signatureImgHtml = invoice.signatureData 
    ? `<img src="${esc(invoice.signatureData)}" alt="Authorised Signature" style="max-height: 60px; max-width: 200px; display: block; margin-top: 10px;" />`
    : `<div style="border-bottom: 1px dashed #ccc; height: 40px; width: 150px; margin-top: 10px;"></div>`

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Finish Logistics Invoice - ${invoice.invoiceNumber}</title>
  <style>
    @page {
      size: auto;
      margin: 0mm; /* Disables default headers & footers including URLs */
    }
    body { 
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; 
      color: #1a1a1a; 
      margin: 15mm 20mm 15mm 20mm; /* Page margins applied to body */
      font-size: 11px; 
      line-height: 1.4; 
      background: #fff; 
    }
    .invoice-container { max-width: 800px; margin: 0 auto; }
    .header-bar { background-color: #FFCC00; border-bottom: 4px solid #D40000; padding: 15px 20px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
    .header-title { font-size: 18px; font-weight: 900; color: #D40000; margin: 0; text-transform: uppercase; font-style: italic; }
    .finish-logo-img { height: 35px; width: auto; display: block; object-fit: contain; }
    .grid-info { display: flex; justify-content: space-between; margin-bottom: 25px; gap: 20px; }
    .address-details { flex: 1; border-left: 3px solid #D40000; padding-left: 12px; }
    .address-title { text-transform: uppercase; font-weight: 900; color: #888; font-size: 9px; margin-bottom: 6px; letter-spacing: 0.5px; }
    .meta-details { width: 300px; }
    .meta-table { width: 100%; border-collapse: collapse; }
    .meta-table td { padding: 4px 0; border-bottom: 1px solid #f2f2f2; }
    .meta-table td.label { color: #555; font-weight: bold; }
    .meta-table td.value { text-align: right; font-weight: 700; font-family: monospace; font-size: 12px; }
    
    .section-title { font-size: 10px; font-weight: 900; color: #D40000; text-transform: uppercase; border-bottom: 2px solid #FFCC00; padding-bottom: 4px; margin-top: 25px; margin-bottom: 10px; }
    
    .invoice-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    .invoice-table th { background: #f7f7f7; text-align: left; padding: 6px 8px; font-weight: bold; text-transform: uppercase; font-size: 9px; color: #555; border-bottom: 1px solid #ccc; }
    .invoice-table td { padding: 8px; border-bottom: 1px solid #eee; }
    .invoice-table tr.total-row td { font-weight: 900; background: #fffdf5; border-top: 1px solid #ccc; border-bottom: 2px solid #ccc; }
    
    .surcharge-grid { display: flex; justify-content: space-between; gap: 20px; margin-bottom: 25px; }
    .surcharge-card { flex: 1; background: #fafafa; border: 1px solid #eee; padding: 12px; border-radius: 4px; }
    .surcharge-table { width: 100%; border-collapse: collapse; }
    .surcharge-table td { padding: 4px 0; }
    .surcharge-table td.amount { text-align: right; font-weight: bold; }

    .footer-summary { display: flex; justify-content: flex-end; margin-top: 30px; border-top: 2px solid #eee; padding-top: 15px; }
    .summary-box { width: 320px; }
    .summary-row { display: flex; justify-content: space-between; padding: 5px 0; font-size: 12px; }
    .summary-row.grand-total { font-size: 16px; font-weight: 900; color: #D40000; background: #fffcf0; padding: 8px; border: 1px solid #FFCC00; border-radius: 3px; margin-top: 5px; }
    
    .invoice-footer { margin-top: 40px; padding-top: 15px; border-top: 1px solid #eee; color: #777; font-size: 9px; text-align: center; }
    .bank-info { font-style: italic; margin-bottom: 12px; }
    
    .signature-area { margin-top: 25px; display: flex; justify-content: space-between; align-items: flex-end; }
    .signature-box { text-align: left; }
    .signature-line { border-top: 1px solid #ccc; width: 200px; margin-top: 5px; padding-top: 3px; font-size: 9px; color: #555; }
    
    @media print {
      body { margin: 10mm 15mm; }
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <!-- Header -->
    <div class="header-bar">
      <div>
        <h1 class="header-title">Finish Logistics Invoice</h1>
        <span style="font-size: 10px; color: #444; font-weight: bold;">DUTIES & TAXES RECEIPT</span>
      </div>
      <img src="/images/logo.png" alt="Finish Logistics" class="finish-logo-img" style="border-radius: 4px;" />
    </div>

    <!-- Meta Grid -->
    <div class="grid-info">
      <div class="address-details">
        <div class="address-title">Invoice Address Details</div>
        <strong>${esc(sender.name)}</strong><br/>
        ${esc(sender.address)}<br/>
        ${esc(sender.city)}, ${esc(sender.state || '')} ${esc(sender.postalCode || '')}<br/>
        <strong>${esc(sender.country).toUpperCase()}</strong><br/>
        <span style="font-size:9px; color:#555;">Email: ${esc(sender.email) || '-'} | Phone: ${esc(sender.phone) || '-'}</span>
      </div>
      
      <div class="meta-details">
        <table class="meta-table">
          <tr>
            <td class="label">Invoice Number</td>
            <td class="value">${invoice.invoiceNumber}</td>
          </tr>
          <tr>
            <td class="label">VAT Number</td>
            <td class="value">${invoice.vatNumber || 'NL852719526B01'}</td>
          </tr>
          <tr>
            <td class="label">Invoice Date</td>
            <td class="value">${invoiceDateStr}</td>
          </tr>
          <tr>
            <td class="label">Payment Due Date</td>
            <td class="value">${paymentDueDateStr}</td>
          </tr>
          <tr>
            <td class="label">Tracking Number</td>
            <td class="value" style="color: #D40000;">${esc(consignment.trackingNumber)}</td>
          </tr>
        </table>
      </div>
    </div>

    <!-- Overview costs -->
    <div class="section-title">Overview Costs</div>
    <table class="invoice-table">
      <thead>
        <tr>
          <th>Type of Service</th>
          <th style="text-align: center;">Shipments</th>
          <th style="text-align: center;">Total Weight</th>
          <th style="text-align: center;">Items</th>
          <th style="text-align: right;">Standard Charge</th>
          <th style="text-align: right;">Extra Charges</th>
          <th style="text-align: right;">VAT Rate</th>
          <th style="text-align: right;">Total Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>EXPRESS WORLDWIDE SERVICE</td>
          <td style="text-align: center;">1</td>
          <td style="text-align: center;">${totalWeight.toFixed(2)} kg</td>
          <td style="text-align: center;">${totalItems}</td>
          <td style="text-align: right;">$${Number(charges.shipping).toFixed(2)}</td>
          <td style="text-align: right;">$${(Number(charges.fuel) + Number(charges.other)).toFixed(2)}</td>
          <td style="text-align: right;">${charges.vatRate}%</td>
          <td style="text-align: right; font-weight: bold;">$${totalAmount.toFixed(2)}</td>
        </tr>
        <tr class="total-row">
          <td>Total Summary</td>
          <td style="text-align: center;">1</td>
          <td style="text-align: center;">${totalWeight.toFixed(2)} kg</td>
          <td style="text-align: center;">${totalItems}</td>
          <td style="text-align: right;">$${Number(charges.shipping).toFixed(2)}</td>
          <td style="text-align: right;">$${(Number(charges.fuel) + Number(charges.other)).toFixed(2)}</td>
          <td style="text-align: right;">-</td>
          <td style="text-align: right;">$${totalAmount.toFixed(2)}</td>
        </tr>
      </tbody>
    </table>

    <!-- Surcharges and VAT break downs -->
    <div class="surcharge-grid">
      <div class="surcharge-card">
        <div class="address-title" style="margin-bottom: 8px;">Analysis of Extra Charges</div>
        <table class="surcharge-table">
          <tr>
            <td>FUEL SURCHARGE</td>
            <td class="amount">$${Number(charges.fuel).toFixed(2)}</td>
          </tr>
          ${Number(charges.other) > 0 ? `
          <tr>
            <td>REMOTE AREA / GENERAL SURCHARGE</td>
            <td class="amount">$${Number(charges.other).toFixed(2)}</td>
          </tr>
          ` : ''}
          <tr style="border-top: 1px solid #ddd;">
            <td style="font-weight: bold; padding-top: 6px;">Total Extra Charges</td>
            <td class="amount" style="padding-top: 6px;">$${(Number(charges.fuel) + Number(charges.other)).toFixed(2)}</td>
          </tr>
        </table>
      </div>

      <div class="surcharge-card">
        <div class="address-title" style="margin-bottom: 8px;">Analysis of VAT</div>
        <table class="surcharge-table">
          <thead>
            <tr style="font-size: 8px; color: #666; font-weight: bold; text-transform: uppercase;">
              <th style="text-align: left; padding-bottom: 4px;">Code</th>
              <th style="text-align: left; padding-bottom: 4px;">Rate</th>
              <th style="text-align: right; padding-bottom: 4px;">Taxable Total</th>
              <th style="text-align: right; padding-bottom: 4px;">VAT Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>A (Standard VAT)</td>
              <td>${charges.vatRate}%</td>
              <td style="text-align: right;">$${subtotal.toFixed(2)}</td>
              <td style="text-align: right; font-weight: bold;">$${vatAmount.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Receiver Address Details -->
    <div class="section-title">Delivery Details (Consignee)</div>
    <div style="background: #fafafa; border: 1px solid #eee; padding: 12px; border-radius: 4px; margin-bottom: 20px;">
      <strong>${esc(receiver.name)}</strong><br/>
      ${esc(receiver.address)}<br/>
      ${esc(receiver.city)}, ${esc(receiver.state || '')} ${esc(receiver.postalCode || '')}<br/>
      <strong>${esc(receiver.country).toUpperCase()}</strong><br/>
      <span style="font-size:9px; color:#555;">Email: ${esc(receiver.email) || '-'} | Phone: ${esc(receiver.phone) || '-'}</span>
    </div>

    <!-- Final summary calculation -->
    <div class="footer-summary">
      <div class="summary-box">
        <div class="summary-row">
          <span>Total Amount (Excl. VAT):</span>
          <strong>$${subtotal.toFixed(2)}</strong>
        </div>
        <div class="summary-row">
          <span>VAT Amount (${charges.vatRate}%):</span>
          <strong>$${vatAmount.toFixed(2)}</strong>
        </div>
        <div class="summary-row grand-total">
          <span>Total Amount Due (USD):</span>
          <strong>$${totalAmount.toFixed(2)}</strong>
        </div>
      </div>
    </div>

    <!-- Signature and authorization -->
    <div class="signature-area">
      <div>
        <p style="margin: 0; color: #555;">For enquiries: please email <strong style="color: #D40000;">${siteConfig.supportEmail}</strong></p>
        <p style="margin: 2px 0 0 0; color: #777; font-size: 8px;">Please mention your Invoice Number on bank transfers.</p>
      </div>
      <div class="signature-box">
        <div class="address-title">Authorized Signature</div>
        ${signatureImgHtml}
        <div class="signature-line">
          Finish Logistics Finance Department
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="invoice-footer">
      <div class="bank-info">
        Payment details: Citibank N.A. Account No: 8593-102948-2849 · International IBAN: NL12CITI085931029482849 · BIC: CITI NL2A
      </div>
      <div>
        The Finish Logistics terms and conditions of payment apply. Standard payment terms are net 30 days from date of invoice.<br/>
        &copy; ${new Date().getFullYear()} Finish Logistics Inc. All rights reserved.
      </div>
    </div>
  </div>
</body>
</html>
  `
}

export function getCommercialInvoiceHtml(consignment: Consignment, invoice: InvoiceDetails): string {
  const { sender, receiver, packages } = consignment
  
  const totalWeight = consignment.packages.reduce((sum, p) => sum + (p.weight || 0), 0)
  const totalValue = consignment.packages.reduce((sum, p) => sum + (p.value || 0), 0)
  const totalPieces = consignment.packages.length

  const invoiceDateStr = new Date(invoice.invoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  const incoterm = invoice.incoterms || 'DDU'

  const signatureImgHtml = invoice.signatureData 
    ? `<img src="${esc(invoice.signatureData)}" alt="Authorised Signature" style="max-height: 50px; max-width: 180px; display: block; margin-top: 5px;" />`
    : `<div style="border-bottom: 1px dashed #999; height: 35px; width: 140px; margin-top: 5px;"></div>`

  // Default Declarant Location to Receiver's City / Country
  const defaultLocation = `${receiver.city || 'Customs Port'}, ${receiver.country}`

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Commercial Invoice - ${consignment.trackingNumber}</title>
  <style>
    @page {
      size: auto;
      margin: 0mm; /* Disable URL and title headers/footers */
    }
    body { 
      font-family: Arial, sans-serif; 
      color: #222; 
      margin: 15mm 20mm 15mm 20mm; /* Body margin applied */
      font-size: 10px; 
      line-height: 1.3; 
      background: #fff; 
    }
    .invoice-container { max-width: 800px; margin: 0 auto; border: 1px solid #999; padding: 20px; }
    .header { border-bottom: 2px solid #D40000; padding-bottom: 10px; margin-bottom: 15px; display: flex; justify-content: space-between; align-items: flex-start; }
    .header h1 { font-size: 20px; font-weight: bold; color: #D40000; margin: 0; text-transform: uppercase; letter-spacing: 1px; }
    .finish-logo-img { height: 35px; width: auto; display: block; object-fit: contain; }
    
    .grid-2x2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 15px; }
    .card { border: 1px solid #ccc; padding: 8px; border-radius: 2px; }
    .card-title { background: #f0f0f0; padding: 4px 6px; font-weight: bold; text-transform: uppercase; font-size: 9px; margin: -8px -8px 8px -8px; border-bottom: 1px solid #ccc; display: flex; align-items: center; }
    .card-number { background: #D40000; color: white; border-radius: 50%; width: 14px; height: 14px; display: flex; justify-content: center; align-items: center; font-size: 8px; margin-right: 6px; }
    
    .goods-table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 15px; }
    .goods-table th { background: #f0f0f0; border: 1px solid #ccc; padding: 6px 8px; font-weight: bold; text-align: left; text-transform: uppercase; font-size: 8px; }
    .goods-table td { border: 1px solid #ccc; padding: 6px 8px; vertical-align: top; }
    
    .checkbox-row { display: flex; gap: 15px; align-items: center; margin-top: 4px; }
    .checkbox-item { display: flex; align-items: center; gap: 4px; }
    .checkbox-box { border: 1px solid #333; width: 10px; height: 10px; text-align: center; line-height: 8px; font-size: 8px; font-weight: bold; }
    
    .declaration { border: 1px solid #ccc; padding: 8px; background: #fafafa; margin-bottom: 15px; font-size: 9px; line-height: 1.4; }
    
    .signature-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; align-items: flex-end; margin-top: 15px; }
    .signature-block { border-top: 1px solid #ccc; padding-top: 4px; margin-top: 10px; }
    
    @media print {
      body { margin: 10mm 15mm; }
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <!-- Header -->
    <div class="header">
      <div>
        <h1>Commercial Invoice</h1>
        <span style="font-size: 10px; font-weight: bold; color: #555;">DATE: ${invoiceDateStr}</span>
      </div>
      <img src="/images/logo.png" alt="Finish Logistics" class="finish-logo-img" style="border-radius: 4px;" />
    </div>

    <!-- Core Shipment Addresses Grid -->
    <div class="grid-2x2">
      <!-- 1. Shipper -->
      <div class="card">
        <div class="card-title">
          <span class="card-number">1</span> Shipper / Exporter
        </div>
        <strong>Company Name:</strong> ${esc(sender.name)}<br/>
        <strong>Address:</strong> ${esc(sender.address)}<br/>
        <strong>City/Town:</strong> ${esc(sender.city)}<br/>
        <strong>State/Country:</strong> ${esc(sender.state || '-')} / ${esc(sender.country).toUpperCase()}<br/>
        <strong>Contact Person:</strong> ${esc(sender.name)}<br/>
        <strong>Phone/Fax No:</strong> ${esc(sender.phone) || '-'}
      </div>

      <!-- 3. Ship To -->
      <div class="card">
        <div class="card-title">
          <span class="card-number">3</span> Ship To (Receiver)
        </div>
        <strong>Company Name:</strong> ${esc(receiver.name)}<br/>
        <strong>Address:</strong> ${esc(receiver.address)}<br/>
        <strong>City/Town:</strong> ${esc(receiver.city)}<br/>
        <strong>State/Country:</strong> ${esc(receiver.state || '-')} / ${esc(receiver.country).toUpperCase()}<br/>
        <strong>Contact Person:</strong> ${esc(receiver.name)}<br/>
        <strong>Phone/Fax No:</strong> ${esc(receiver.phone) || '-'}
      </div>

      <!-- 2. Airwaybill details -->
      <div class="card">
        <div class="card-title">
          <span class="card-number">2</span> Airwaybill / Logistics Info
        </div>
        <table style="width: 100%; font-size: 9px; line-height: 1.4;">
          <tr>
            <td><strong>Airwaybill No:</strong></td>
            <td style="color:#D40000; font-weight: bold; font-family: monospace; font-size: 11px;">${esc(consignment.trackingNumber)}</td>
          </tr>
          <tr>
            <td><strong>No. of Pieces:</strong></td>
            <td>${totalPieces}</td>
          </tr>
          <tr>
            <td><strong>Total Weight:</strong></td>
            <td>${totalWeight.toFixed(2)} kg</td>
          </tr>
          <tr>
            <td><strong>Dimensions:</strong></td>
            <td>
              ${packages[0]?.dimensions 
                ? `${packages[0].dimensions.length}x${packages[0].dimensions.width}x${packages[0].dimensions.height} cm`
                : 'Standard Box'
              }
            </td>
          </tr>
        </table>
      </div>

      <!-- 4. Bill To -->
      <div class="card">
        <div class="card-title">
          <span class="card-number">4</span> Bill To (Duties & Taxes)
        </div>
        <strong>Billing Option:</strong> ${invoice.dutiesTaxesPaidBy === 'shipper' ? 'Bill to Shipper (DDP)' : 'Bill to Receiver (DDU)'}<br/>
        <strong>Company Name:</strong> ${invoice.dutiesTaxesPaidBy === 'shipper' ? esc(sender.name) : esc(receiver.name)}<br/>
        <strong>Address:</strong> ${invoice.dutiesTaxesPaidBy === 'shipper' ? esc(sender.address) : esc(receiver.address)}<br/>
        <strong>Contact Email:</strong> ${invoice.dutiesTaxesPaidBy === 'shipper' ? esc(sender.email) : esc(receiver.email)}<br/>
        <strong>Contact Phone:</strong> ${invoice.dutiesTaxesPaidBy === 'shipper' ? esc(sender.phone) : esc(receiver.phone)}
      </div>
    </div>

    <!-- Goods table (5) -->
    <div class="card-title" style="margin-bottom: 0;">
      <span class="card-number">5</span> Full Description of Goods & Declared Values
    </div>
    <table class="goods-table">
      <thead>
        <tr>
          <th>Full Description of Goods</th>
          <th style="width: 100px;">Harmonised Code</th>
          <th style="width: 70px; text-align: center;">No. of Pcs</th>
          <th style="width: 70px; text-align: center;">Currency</th>
          <th style="width: 80px; text-align: right;">Unit Value</th>
          <th style="width: 80px; text-align: right;">Total Value</th>
        </tr>
      </thead>
      <tbody>
        ${packages.map(p => `
          <tr>
            <td>${esc(p.description)}</td>
            <td style="font-family: monospace;">${esc((p as any).hsTariffCode) || '8517.13.00'}</td>
            <td style="text-align: center;">1 Pc</td>
            <td style="text-align: center;">USD</td>
            <td style="text-align: right;">$${Number(p.value || 0).toFixed(2)}</td>
            <td style="text-align: right; font-weight: bold;">$${Number(p.value || 0).toFixed(2)}</td>
          </tr>
        `).join('')}
        <tr style="background: #fafafa; font-weight: bold;">
          <td colspan="4" style="text-align: right; border-top: 2px solid #aaa;">Total Invoice Value</td>
          <td colspan="2" style="text-align: right; font-size: 11px; color:#D40000; font-weight: 900; border-top: 2px solid #aaa;">USD $${totalValue.toFixed(2)}</td>
        </tr>
      </tbody>
    </table>

    <!-- INCO Terms & Reason for Export -->
    <div class="grid-2x2">
      <div class="card">
        <div class="card-title">
          <span class="card-number">11</span> INCO Terms (Terms of Trade)
        </div>
        <div class="checkbox-row">
          <div class="checkbox-item">
            <div class="checkbox-box">${incoterm === 'FOB' ? '✓' : ''}</div> <span>FOB</span>
          </div>
          <div class="checkbox-item">
            <div class="checkbox-box">${incoterm === 'DDU' ? '✓' : ''}</div> <span>DDU (DAP)</span>
          </div>
          <div class="checkbox-item">
            <div class="checkbox-box">${incoterm === 'DDP' ? '✓' : ''}</div> <span>DDP</span>
          </div>
          <div class="checkbox-item">
            <div class="checkbox-box">${incoterm === 'CIP' ? '✓' : ''}</div> <span>CIP</span>
          </div>
        </div>
        <p style="font-size: 8px; color: #666; margin: 6px 0 0 0;">Destination: ${receiver.city}, ${receiver.country}</p>
      </div>

      <div class="card">
        <div class="card-title">
          <span class="card-number">12</span> Reason for Export
        </div>
        <div style="font-weight: bold; font-size: 11px; color: #D40000; padding: 4px 0;">
          ${invoice.reasonForExport || 'Commercial Sale'}
        </div>
      </div>
    </div>

    <!-- Declaration text (13) -->
    <div class="declaration">
      <span style="font-weight: bold; text-transform: uppercase; font-size: 8px; display: block; margin-bottom: 4px;">13 Declaration of Origin & Integrity</span>
      I declare that the information in this commercial invoice is true and correct to the best of my knowledge and belief, and that the contents of this shipment are as described above. The goods are of <strong>SOUTH KOREA</strong> origin.
    </div>

    <!-- Signature and authorization (14) -->
    <div class="card" style="padding: 12px;">
      <div class="card-title">
        <span class="card-number">14</span> Authorisation & Signatures
      </div>
      
      <div class="signature-grid">
        <div>
          <strong>I, (Name):</strong> ${esc(invoice.declarationName) || 'Authorized Officer'}<br/>
          <div class="signature-block">
            Name & Title of Declarant
          </div>
          <br/>
          <strong>Company / Firm:</strong> ${esc(sender.name)}<br/>
          <div class="signature-block">
            Exporter Company stamp
          </div>
        </div>
        
        <div style="text-align: right;">
          <div style="display: inline-block; text-align: left;">
            <strong>Authorized Signature:</strong><br/>
            ${signatureImgHtml}
            <div class="signature-block" style="width: 180px;">
              Signed at: ${defaultLocation}<br/>
              Date: ${invoiceDateStr}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
  `
}

export const getDhlExpressInvoiceHtml = getFinishExpressInvoiceHtml
