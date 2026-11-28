'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function line(name, hsn, price, qty, gstRate) {
  return { name: name, sku: 'TEST-' + hsn, hsn: hsn, price: price, qty: qty, gstRate: gstRate };
}

var cases = [
  {
    name: 'CURRENT BEHAVIOUR: #1001 without coupon keeps 5% and 18% line GST',
    id: 1001,
    coupon: '',
    items: [line('Assam CTC Masala Chai', '0902', 140, 2, 18), line('Toor Dal', '0713', 165, 2, 5)],
    expectedInvoice: { subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9, rowGst: [18, 5] },
    expectedPricing: { subtotal: 610, discount: 0, tax: 66.9, total: 676.9 }
  },
  {
    name: '#1002 SAVE10 invoice applies its capped discount before tax',
    id: 1002,
    coupon: 'SAVE10',
    items: [line('Basmati Rice', '1006', 640, 1, 5), line('Sunflower Oil', '1512', 190, 2, 5)],
    expectedInvoice: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9, rowGst: [5, 5] },
    expectedPricing: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 }
  },
  {
    name: '#1004 SAVE10 invoice honors the ₹150 cap before tax',
    id: 1004,
    coupon: 'SAVE10',
    items: [line('Groundnut Oil', '1508', 1120, 2, 5)],
    expectedInvoice: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, rowGst: [5] },
    expectedPricing: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008 without coupon retains all-18% GST totals',
    id: 1008,
    coupon: '',
    items: [line('Assam CTC Masala Chai', '0902', 140, 1, 18), line('Kokum Sherbet', '2106', 180, 2, 18)],
    expectedInvoice: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590, rowGst: [18, 18] },
    expectedPricing: { subtotal: 500, discount: 0, tax: 90, total: 590 }
  }
];

cases.forEach(function (scenario) {
  test(scenario.name, function () {
    var order = { id: scenario.id, coupon: scenario.coupon, items: scenario.items };
    var invoiceFigures = invoice.computeInvoiceFigures(order);
    var checkoutFigures = pricing.computeTotals(scenario.items, scenario.coupon);

    assert.deepEqual({
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      rowGst: invoiceFigures.rows.map(function (row) { return row.gstPercent; })
    }, scenario.expectedInvoice);
    assert.deepEqual({
      subtotal: checkoutFigures.subtotal,
      discount: checkoutFigures.discount,
      tax: checkoutFigures.tax,
      total: checkoutFigures.total
    }, scenario.expectedPricing);
  });
});

test('invoice figures and line GST match checkout with pre-tax capped discounts', function () {
  cases.forEach(function (scenario) {
    var invoiceFigures = invoice.computeInvoiceFigures({
      id: scenario.id,
      coupon: scenario.coupon,
      items: scenario.items
    });
    var checkoutFigures = pricing.computeTotals(scenario.items, scenario.coupon);

    assert.deepEqual({
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      lines: invoiceFigures.rows.map(function (row) {
        return {
          gross: row.line,
          discount: row.discount,
          taxable: row.taxable,
          gstPercent: row.gstPercent,
          tax: row.lineTax,
          net: row.net
        };
      })
    }, {
      subtotal: checkoutFigures.subtotal,
      discount: checkoutFigures.discount,
      tax: checkoutFigures.tax,
      cgst: checkoutFigures.cgst,
      sgst: checkoutFigures.sgst,
      total: checkoutFigures.total,
      lines: checkoutFigures.lines.map(function (lineItem) {
        return {
          gross: lineItem.gross,
          discount: lineItem.discount,
          taxable: lineItem.taxable,
          gstPercent: lineItem.gstPercent,
          tax: lineItem.tax,
          net: lineItem.net
        };
      })
    }, scenario.name);
  });
});
