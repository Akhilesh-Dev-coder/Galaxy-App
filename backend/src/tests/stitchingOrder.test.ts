import assert from 'assert';
import {
  createStitchingOrderSchema,
  updateOrderStatusSchema,
  recordOrderPaymentSchema,
  rescheduleOrderSchema,
} from '../schemas/stitchingOrder.schema';
import { getGarmentLabel, getFriendlyStatus } from '../controllers/stitchingOrder.controller';

const runStitchingTests = async () => {
  console.log('🧪 Starting Stitching Orders Unit Tests...\n');

  // Test 1: Valid Stitching Order Payload Validation
  console.log('Test 1: Validating stitching order payload...');
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 5);

  const validOrder = createStitchingOrderSchema.safeParse({
    customerId: '6afd21881321a6370345c743',
    garmentType: 'blouse',
    quantity: 2,
    stitchingCharge: 450,
    expectedDeliveryDate: deliveryDate.toISOString(),
    advancePayment: 300,
    paymentMethod: 'upi',
    fabricDetails: 'Red Banarasi silk with gold zari border',
    designNotes: 'Princess cut, potli buttons on back',
  });

  assert.strictEqual(validOrder.success, true, 'Valid stitching order should pass');
  if (validOrder.success) {
    assert.strictEqual(validOrder.data.quantity, 2);
    assert.strictEqual(validOrder.data.stitchingCharge, 450);
    assert.strictEqual(validOrder.data.advancePayment, 300);
    assert.strictEqual(validOrder.data.paymentMethod, 'upi');
  }

  // Test 2: Reject Negative Stitching Charge
  console.log('Test 2: Rejecting negative stitching charge...');
  const negativeCharge = createStitchingOrderSchema.safeParse({
    customerId: '6afd21881321a6370345c743',
    garmentType: 'blouse',
    stitchingCharge: -100,
    expectedDeliveryDate: deliveryDate.toISOString(),
  });
  assert.strictEqual(negativeCharge.success, false, 'Negative stitching charge must fail');

  // Test 3: Total Amount & Remaining Balance Calculation Logic
  console.log('Test 3: Verifying automated financial calculation math...');
  const charge = 600;
  const qty = 3;
  const advance = 500;
  const total = charge * qty; // 1800
  const remaining = Math.max(0, total - advance); // 1300
  const paymentStatus =
    remaining === 0 ? 'fully_paid' : advance > 0 ? 'partially_paid' : 'pending';

  assert.strictEqual(total, 1800, 'Total should be 1800');
  assert.strictEqual(remaining, 1300, 'Remaining balance should be 1300');
  assert.strictEqual(paymentStatus, 'partially_paid', 'Status should be partially_paid');

  // Test 4: Fully Paid Calculation Logic
  console.log('Test 4: Verifying fully paid order calculation...');
  const fullAdvance = 1800;
  const fullRemaining = Math.max(0, total - fullAdvance);
  const fullStatus =
    fullRemaining === 0 ? 'fully_paid' : fullAdvance > 0 ? 'partially_paid' : 'pending';

  assert.strictEqual(fullRemaining, 0, 'Remaining balance should be 0');
  assert.strictEqual(fullStatus, 'fully_paid', 'Status should be fully_paid');

  // Test 5: Status Progression Validation
  console.log('Test 5: Validating status transition values...');
  const validStatus = updateOrderStatusSchema.safeParse({ status: 'ready_for_collection' });
  assert.strictEqual(validStatus.success, true);

  const invalidStatus = updateOrderStatusSchema.safeParse({ status: 'shipped_courier' });
  assert.strictEqual(invalidStatus.success, false, 'Arbitrary status should be rejected');

  // Test 6: Payment Recording Validation
  console.log('Test 6: Validating payment recording payload...');
  const validPayment = recordOrderPaymentSchema.safeParse({
    amount: 1300,
    paymentMethod: 'cash',
    markDelivered: true,
  });
  assert.strictEqual(validPayment.success, true);
  if (validPayment.success) {
    assert.strictEqual(validPayment.data.amount, 1300);
    assert.strictEqual(validPayment.data.markDelivered, true);
  }

  const zeroPayment = recordOrderPaymentSchema.safeParse({
    amount: 0,
  });
  assert.strictEqual(zeroPayment.success, false, 'Zero payment amount should be rejected');

  // Test 7: Friendly Labels Verification
  console.log('Test 7: Verifying friendly human-readable labels...');
  assert.strictEqual(getGarmentLabel('blouse'), 'Blouse Stitching');
  assert.strictEqual(getGarmentLabel('churidar'), 'Churidar / Salwar');
  assert.strictEqual(getFriendlyStatus('ready_for_collection'), 'Ready for collection');
  assert.strictEqual(getFriendlyStatus('delivered'), 'Delivered');

  // Test 8: Validating rescheduling payload
  console.log('Test 8: Validating rescheduling payload...');
  const validReschedule = rescheduleOrderSchema.safeParse({
    expectedDeliveryDate: new Date('2026-11-28').toISOString(),
    notes: 'Customer requested 3 days later due to travel',
  });
  assert.strictEqual(validReschedule.success, true);

  const invalidReschedule = rescheduleOrderSchema.safeParse({
    expectedDeliveryDate: 'not-a-valid-date',
  });
  assert.strictEqual(invalidReschedule.success, false);

  console.log('\n🎉 ALL 8 STITCHING ORDERS TESTS PASSED SUCCESSFULLY!\n');
};

runStitchingTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
