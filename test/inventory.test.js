'use strict';

var test = require('node:test');
var assert = require('node:assert');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('check accepts qty 1 when sellable stock is 1', function () {
  var product = { id: 1, name: 'Rice', stock: 1, reserved: 0 };

  var result = inventory.check([product], [{ id: 1, qty: 1 }]);

  assert.deepStrictEqual(result, { ok: true });
});

test('CURRENT BEHAVIOUR: check rejects qty 2 when sellable stock is 1', function () {
  var product = { id: 1, name: 'Rice', stock: 1, reserved: 0 };

  var result = inventory.check([product], [{ id: 1, qty: 2 }]);

  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.msg, 'Rice is out of stock (1 sellable available)');
});

test('CURRENT BEHAVIOUR: check accepts qty 0 when sellable stock is 1', function () {
  var product = { id: 1, name: 'Rice', stock: 1, reserved: 0 };

  var result = inventory.check([product], [{ id: 1, qty: 0 }]);

  assert.deepStrictEqual(result, { ok: true });
});

test('check accepts qty 1 when stock 4 has 3 reserved', function () {
  var product = { id: 1, name: 'Rice', stock: 4, reserved: 3 };

  var result = inventory.check([product], [{ id: 1, qty: 1 }]);

  assert.deepStrictEqual(result, { ok: true });
});

test('cancelling a pending order restores its stock once without changing reservations', function () {
  var product = { id: 1, sku: 'RICE-1', name: 'Rice', hsn: '1006', price: 100, stock: 5, reserved: 2 };
  var items = [{ id: 1, sku: 'RICE-1', name: 'Rice', hsn: '1006', price: 100, qty: 2 }];
  var db = {
    products: [product],
    orders: [{
      id: 10,
      paymentMode: 'cash',
      status: 'pending',
      items: items,
      total: 200
    }]
  };
  var stockAndReserved = [[product.stock, product.reserved]];

  inventory.reserve(db.products, items);
  stockAndReserved.push([product.stock, product.reserved]);

  var result = orders.cancel(db, 10, 'Test cancellation');
  stockAndReserved.push([product.stock, product.reserved]);

  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.order.status, 'cancelled');
  assert.deepStrictEqual(stockAndReserved, [[5, 2], [3, 2], [5, 2]]);
});

test('CORRECT BEHAVIOUR: accepts exactly remaining sellable stock and restores it once on cancel', function () {
  var product = { id: 1, sku: 'RICE-1', name: 'Rice', hsn: '1006', price: 100, stock: 1, reserved: 0 };
  var items = [{ id: 1, sku: 'RICE-1', name: 'Rice', hsn: '1006', price: 100, qty: 1 }];
  var db = {
    products: [product],
    orders: [{
      id: 10,
      paymentMode: 'cash',
      status: 'pending',
      items: items,
      total: 100
    }]
  };
  var canSellLastUnit = inventory.check(db.products, items).ok;
  var duplicateLines = [
    { id: 2, qty: 2 },
    { id: 2, qty: 2 }
  ];
  var blocksCombinedOverage = !inventory.check(
    [{ id: 2, name: 'Flour', stock: 3, reserved: 0 }],
    duplicateLines
  ).ok;
  var stockBefore = product.stock;

  inventory.reserve(db.products, items);
  var stockAfterReserve = product.stock;
  var firstCancel = orders.cancel(db, 10, 'Test cancellation');
  var stockAfterFirstCancel = product.stock;
  var secondCancel = orders.cancel(db, 10, 'Repeated test cancellation');
  var stockAfterSecondCancel = product.stock;

  assert.deepStrictEqual({
    canSellLastUnit: canSellLastUnit,
    blocksCombinedOverage: blocksCombinedOverage,
    stockBefore: stockBefore,
    stockAfterReserve: stockAfterReserve,
    firstCancelOk: firstCancel.ok,
    stockAfterFirstCancel: stockAfterFirstCancel,
    secondCancelOk: secondCancel.ok,
    stockAfterSecondCancel: stockAfterSecondCancel
  }, {
    canSellLastUnit: true,
    blocksCombinedOverage: true,
    stockBefore: 1,
    stockAfterReserve: 0,
    firstCancelOk: true,
    stockAfterFirstCancel: 1,
    secondCancelOk: false,
    stockAfterSecondCancel: 1
  });
});
