// Client-side PDF slips for Evora orders (jsPDF, loaded on demand so
// the shop bundle stays light). One order per page, in the same shape
// as the printed slip: Evora header, order number, customer, delivery
// address, items and totals.
//
// Evora orders store items as { id, ml, qty } — no name or price — so
// item names and unit prices are resolved from the products list passed
// in (price_30 / price_50 / price_100 by ml). A tester bundle also
// carries { testerQty, testers: [names] }: its unit price is
// testerQty x price_50 (the per-tester price) and its line lists the
// chosen fragrances. If a product was deleted
// after the order, its line shows the id and no price; the order totals
// themselves always come from the order row, so they stay correct.
export const STATUS_LABEL = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  packed: 'Packed',
  dispatched: 'Dispatched',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

function paymentLabel(pay) {
  if (pay === 'Cash on Delivery') return 'Cash on Delivery (COD)';
  return pay || '—';
}

function unitPrice(product, item) {
  if (!product) return null;
  const ml = item && item.ml;
  if (item && item.id === 'tester-set') {
    const n = item.testerQty || (Array.isArray(item.testers) ? item.testers.length : 0);
    return product.price_50 != null ? product.price_50 * n : null;
  }
  if (ml === 30 && product.price_30 != null) return product.price_30;
  if (ml === 100 && product.price_100 != null) return product.price_100;
  if (product.price_50 != null) return product.price_50;
  return null;
}

async function loadJsPdf() {
  const mod = await import('jspdf');
  return mod.jsPDF;
}

function fillDoc(doc, orders, products) {
  const byId = {};
  (Array.isArray(products) ? products : []).forEach((p) => { byId[p.id] = p; });
  const M = 18;
  const W = 210 - M * 2;
  orders.forEach((order, idx) => {
    if (idx > 0) doc.addPage();
    let y = 20;
    const line = (text, { bold = false, size = 11, gap = 7 } = {}) => {
      if (y > 272) { doc.addPage(); y = 20; }
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      doc.splitTextToSize(String(text ?? ''), W).forEach((p) => {
        doc.text(p, M, y);
        y += gap;
      });
    };
    const blank = () => { y += 4; };

    line('EVORA', { bold: true, size: 16, gap: 8 });
    line('Elegance lingers.', { size: 10, gap: 10 });
    line(`Order ${order.order_no}`, { bold: true, size: 13, gap: 8 });
    line(`Placed: ${order.created_at ? new Date(order.created_at).toLocaleString('en-PK') : '—'}`);
    line(`Status: ${STATUS_LABEL[order.status] || order.status}`);
    line(`Payment: ${paymentLabel(order.payment_method)}`);
    blank();
    line('Customer', { bold: true });
    line(order.customer_name || '—');
    line(order.phone || '—');
    if (order.email) line(order.email);
    blank();
    line('Deliver To', { bold: true });
    if (order.address) line(order.address);
    line(`${order.city || '—'}${order.postcode ? ` ${order.postcode}` : ''}`);
    line('Pakistan');
    blank();
    line('Items', { bold: true });
    (Array.isArray(order.items) ? order.items : []).forEach((it) => {
      const p = byId[it.id];
      const unit = unitPrice(p, it);
      const name = p ? p.name : (it.id === 'tester-set' ? 'Build Your Tester Set' : (it.id || 'Perfume'));
      const total = unit != null ? ` — Rs. ${(unit * (it.qty || 0)).toLocaleString('en-PK')}` : '';
      if (it.id === 'tester-set') {
        const names = Array.isArray(it.testers) ? it.testers : [];
        const n = it.testerQty || names.length;
        line(`${it.qty} x ${name} (${n} testers)${names.length ? `: ${names.join(', ')}` : ''}${total}`);
      } else {
        line(`${it.qty} x ${name} (${it.ml} ml)${total}`);
      }
    });
    blank();
    line(`Subtotal: Rs. ${(order.subtotal || 0).toLocaleString('en-PK')}`);
    line(`Delivery: Rs. ${(order.delivery_fee || 0).toLocaleString('en-PK')}`);
    line(`Total: Rs. ${(order.total || 0).toLocaleString('en-PK')}`, { bold: true, size: 12 });
  });
  return doc;
}

// One order → one PDF file.
export async function downloadOrderPdf(order, products) {
  try {
    const JsPdf = await loadJsPdf();
    fillDoc(new JsPdf(), [order], products).save(`Evora-${order.order_no}.pdf`);
  } catch {
    window.alert('Could not create the PDF — please check your connection and try again.');
  }
}

// Many orders → one PDF file, one order per page.
export async function downloadOrdersPdf(orders, products) {
  try {
    const JsPdf = await loadJsPdf();
    fillDoc(new JsPdf(), orders, products).save('Evora-confirmed-orders.pdf');
  } catch {
    window.alert('Could not create the PDF — please check your connection and try again.');
  }
}

// Testable in Node: builds the document without downloading it.
export async function buildOrdersPdfDoc(orders, products) {
  const JsPdf = await loadJsPdf();
  return fillDoc(new JsPdf(), orders, products);
}
