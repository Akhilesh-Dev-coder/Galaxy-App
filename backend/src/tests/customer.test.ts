import assert from 'assert';
import {
  createCustomerSchema,
  updateCustomerSchema,
  blouseMeasurementSchema,
  churidarMeasurementSchema,
} from '../schemas/customer.schema';

const runCustomerTests = async () => {
  console.log('🧪 Starting Customer & Measurement Unit Tests...\n');

  // Test 1: Valid Customer Input
  console.log('Test 1: Validating customer creation payload...');
  const validCustomer = createCustomerSchema.safeParse({
    name: 'Ananya Sharma',
    phone: '+91 98450-12345',
    address: '14, Temple Street, Bangalore',
    notes: 'Prefers cotton fabrics',
    measurements: {
      blouse: {
        length: 14.5,
        chest: 36,
        waist: 30,
        shoulder: 14,
        sleeveLength: 10.5,
        frontNeck: 6.5,
        backNeck: 8.5,
        notes: 'Princess cut with piping',
      },
    },
  });

  assert.strictEqual(validCustomer.success, true, 'Valid customer data should parse successfully');
  if (validCustomer.success) {
    // Phone should be sanitized to 9845012345
    assert.strictEqual(validCustomer.data.phone, '9845012345');
    assert.strictEqual(validCustomer.data.measurements?.blouse?.length, 14.5);
    assert.strictEqual(validCustomer.data.measurements?.blouse?.chest, 36);
  }

  // Test 2: Reject Invalid Short Customer Phone
  console.log('Test 2: Rejecting invalid short phone numbers...');
  const invalidPhone = createCustomerSchema.safeParse({
    name: 'Ananya',
    phone: '12345',
  });
  assert.strictEqual(invalidPhone.success, false, 'Short phone number should be rejected');

  // Test 3: Reject Empty Name
  console.log('Test 3: Rejecting empty customer name...');
  const emptyName = createCustomerSchema.safeParse({
    name: '   ',
    phone: '9845012345',
  });
  assert.strictEqual(emptyName.success, false, 'Blank name should fail validation');

  // Test 4: Blouse Measurement Schema with String & Number Decimals
  console.log('Test 4: Testing Blouse measurements with string/decimal inputs...');
  const parsedBlouse = blouseMeasurementSchema.safeParse({
    length: '14.5', // String parsed into float 14.5
    chest: 38,
    waist: '32',
    notes: 'Deep back with latkan',
  });
  assert.strictEqual(parsedBlouse.success, true);
  if (parsedBlouse.success) {
    assert.strictEqual(parsedBlouse.data.length, 14.5);
    assert.strictEqual(parsedBlouse.data.chest, 38);
    assert.strictEqual(parsedBlouse.data.waist, 32);
  }

  // Test 5: Churidar Measurement Schema
  console.log('Test 5: Testing Churidar measurements...');
  const parsedChuridar = churidarMeasurementSchema.safeParse({
    topLength: 42,
    chest: 38,
    waist: 32,
    hip: 40,
    bottomLength: 38,
    ankleRound: 12,
    notes: 'Straight cut kurti with pocket',
  });
  assert.strictEqual(parsedChuridar.success, true);
  if (parsedChuridar.success) {
    assert.strictEqual(parsedChuridar.data.topLength, 42);
    assert.strictEqual(parsedChuridar.data.ankleRound, 12);
  }

  // Test 6: Partial Customer Update Validation
  console.log('Test 6: Validating partial customer profile updates...');
  const partialUpdate = updateCustomerSchema.safeParse({
    notes: 'Changed address to Indiranagar',
  });
  assert.strictEqual(partialUpdate.success, true, 'Partial update should succeed');

  console.log('\n🎉 ALL 6 CUSTOMER & MEASUREMENT TESTS PASSED SUCCESSFULLY!\n');
};

runCustomerTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
