import assert from 'assert';
import bcrypt from 'bcryptjs';
import { registerSchema, loginSchema } from '../schemas/auth.schema';
import { signToken, verifyToken } from '../utils/jwt.util';

const runTests = async () => {
  console.log('🧪 Starting Auth & Security Unit Tests...\n');

  // Test 1: Zod Register Schema Validation
  console.log('Test 1: Validating registration inputs...');
  const validRegister = registerSchema.safeParse({
    name: 'Lakshmi',
    phone: '9876543210',
    password: 'securePassword123',
    businessName: 'Galaxy Boutique',
  });
  assert.strictEqual(validRegister.success, true, 'Valid registration payload should pass');
  if (validRegister.success) {
    assert.strictEqual(validRegister.data.phone, '9876543210');
  }

  // Test 2: Reject invalid phone numbers
  console.log('Test 2: Rejecting invalid phone numbers...');
  const invalidPhone = registerSchema.safeParse({
    name: 'Lakshmi',
    phone: '123', // Too short
    password: 'securePassword123',
  });
  assert.strictEqual(invalidPhone.success, false, 'Short phone number should be rejected');

  // Test 3: Reject short password
  console.log('Test 3: Rejecting short passwords...');
  const shortPassword = registerSchema.safeParse({
    name: 'Lakshmi',
    phone: '9876543210',
    password: '123', // Less than 6 characters
  });
  assert.strictEqual(shortPassword.success, false, 'Password under 6 chars should fail');

  // Test 4: JWT Token Signing and Verification
  console.log('Test 4: Testing JWT signing & verification...');
  const payload = { id: 'user_12345', phone: '9876543210', role: 'owner' as const };
  const token = signToken(payload);
  assert.ok(typeof token === 'string' && token.length > 20, 'Token must be a valid JWT string');

  const decoded = verifyToken(token);
  assert.ok(decoded !== null, 'Token verification should succeed');
  assert.strictEqual(decoded?.id, 'user_12345');
  assert.strictEqual(decoded?.phone, '9876543210');
  assert.strictEqual(decoded?.role, 'owner');

  // Test 5: Reject invalid/tampered JWT Token
  console.log('Test 5: Rejecting tampered JWT tokens...');
  const tamperedToken = token + 'tampered';
  const invalidDecoded = verifyToken(tamperedToken);
  assert.strictEqual(invalidDecoded, null, 'Tampered token must return null');

  // Test 6: Bcrypt Password Hashing and Comparison
  console.log('Test 6: Testing Bcrypt password hashing & comparison...');
  const plainPassword = 'boutiqueSecret2026';
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(plainPassword, salt);

  const isMatchPositive = await bcrypt.compare(plainPassword, hash);
  assert.strictEqual(isMatchPositive, true, 'Matching password must return true');

  const isMatchNegative = await bcrypt.compare('wrongPassword', hash);
  assert.strictEqual(isMatchNegative, false, 'Non-matching password must return false');

  // Test 7: Validating single-user 'Anu' credentials
  console.log('Test 7: Validating individual owner username login schema (Anu)...');
  const anuLogin = loginSchema.safeParse({
    phone: 'Anu',
    password: 'Anu@123',
  });
  assert.strictEqual(anuLogin.success, true, 'Anu login payload should pass validation');
  if (anuLogin.success) {
    assert.strictEqual(anuLogin.data.phone, 'Anu');
    assert.strictEqual(anuLogin.data.password, 'Anu@123');
  }

  console.log('\n🎉 ALL 7 AUTH & SECURITY TESTS PASSED SUCCESSFULLY!\n');
};

runTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
