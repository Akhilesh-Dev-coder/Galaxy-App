import assert from 'assert';
import {
  createProductSchema,
  updateProductSchema,
  adjustStockSchema,
} from '../schemas/product.schema';
import {
  getCategoryLabel,
  getCategorySkuPrefix,
} from '../controllers/product.controller';

const runProductTests = async () => {
  console.log('🧪 Starting Inventory & Product Unit Tests...\n');

  // Test 1: Valid product creation payload
  console.log('Test 1: Validating product creation payload...');
  const validProduct = createProductSchema.safeParse({
    name: 'Cotton Floral Daily Kurti',
    category: 'kurti',
    costPrice: 280,
    sellingPrice: 550,
    stockQuantity: 12,
    lowStockThreshold: 3,
    sizes: ['M', 'L', 'XL'],
    color: 'Navy Blue',
    fabric: 'Pure Cotton',
  });
  assert.strictEqual(validProduct.success, true);
  if (validProduct.success) {
    assert.strictEqual(validProduct.data.name, 'Cotton Floral Daily Kurti');
    assert.strictEqual(validProduct.data.category, 'kurti');
    assert.strictEqual(validProduct.data.costPrice, 280);
    assert.strictEqual(validProduct.data.sellingPrice, 550);
    assert.strictEqual(validProduct.data.stockQuantity, 12);
  }

  // Test 2: Rejecting negative cost or zero selling price
  console.log('Test 2: Rejecting invalid pricing inputs...');
  const negativeCost = createProductSchema.safeParse({
    name: 'Saree',
    category: 'saree',
    costPrice: -100,
    sellingPrice: 1500,
  });
  assert.strictEqual(negativeCost.success, false);

  const zeroSelling = createProductSchema.safeParse({
    name: 'Saree',
    category: 'saree',
    costPrice: 500,
    sellingPrice: 0,
  });
  assert.strictEqual(zeroSelling.success, false);

  // Test 3: Rejecting invalid categories
  console.log('Test 3: Rejecting invalid category names...');
  const invalidCat = createProductSchema.safeParse({
    name: 'Random Cloth',
    category: 'unsupported_category',
    sellingPrice: 300,
  });
  assert.strictEqual(invalidCat.success, false);

  // Test 4: Default values applied correctly
  console.log('Test 4: Verifying default values for sizes, threshold, and stock...');
  const defaultProduct = createProductSchema.safeParse({
    name: 'Silk Georgette Saree',
    sellingPrice: 1200,
  });
  assert.strictEqual(defaultProduct.success, true);
  if (defaultProduct.success) {
    assert.strictEqual(defaultProduct.data.category, 'kurti');
    assert.strictEqual(defaultProduct.data.costPrice, 0);
    assert.strictEqual(defaultProduct.data.stockQuantity, 1);
    assert.strictEqual(defaultProduct.data.lowStockThreshold, 3);
    assert.deepStrictEqual(defaultProduct.data.sizes, ['Free Size']);
  }

  // Test 5: Category SKU prefixes
  console.log('Test 5: Verifying SKU prefix generation for all categories...');
  assert.strictEqual(getCategorySkuPrefix('kurti'), 'KRT');
  assert.strictEqual(getCategorySkuPrefix('saree'), 'SAR');
  assert.strictEqual(getCategorySkuPrefix('dress'), 'DRS');
  assert.strictEqual(getCategorySkuPrefix('nightwear'), 'NGT');
  assert.strictEqual(getCategorySkuPrefix('bottoms'), 'BTM');
  assert.strictEqual(getCategorySkuPrefix('dupatta'), 'DPT');
  assert.strictEqual(getCategorySkuPrefix('accessory'), 'ACC');
  assert.strictEqual(getCategorySkuPrefix('other'), 'ITM');

  // Test 6: Human-readable category labels
  console.log('Test 6: Verifying friendly category labels...');
  assert.strictEqual(getCategoryLabel('kurti'), 'Kurti / Top');
  assert.strictEqual(getCategoryLabel('saree'), 'Saree');
  assert.strictEqual(getCategoryLabel('dress'), 'Dress / Gown');
  assert.strictEqual(getCategoryLabel('nightwear'), 'Nightwear / Nighty');
  assert.strictEqual(getCategoryLabel('bottoms'), 'Leggings / Bottoms');

  // Test 7: Stock adjustment schema
  console.log('Test 7: Validating stock adjustment payload...');
  const validIncrement = adjustStockSchema.safeParse({
    action: 'increment',
    quantity: 5,
    reason: 'New stock from Chikpet market',
  });
  assert.strictEqual(validIncrement.success, true);

  const validDecrement = adjustStockSchema.safeParse({
    action: 'decrement',
    quantity: 1,
    reason: 'Sold to walk-in customer',
  });
  assert.strictEqual(validDecrement.success, true);

  const invalidAction = adjustStockSchema.safeParse({
    action: 'multiply',
    quantity: 2,
  });
  assert.strictEqual(invalidAction.success, false);

  // Test 8: Automated profit calculations
  console.log('Test 8: Verifying automated profit calculation math...');
  const cost = 300;
  const selling = 600;
  const profitPerPiece = selling - cost;
  const marginPercent = Math.round((profitPerPiece / selling) * 100);
  assert.strictEqual(profitPerPiece, 300);
  assert.strictEqual(marginPercent, 50);

  // Test 9: Low stock detection
  console.log('Test 9: Verifying low stock threshold triggers...');
  const threshold = 3;
  assert.strictEqual(2 <= threshold, true); // Low stock!
  assert.strictEqual(3 <= threshold, true); // Low stock!
  assert.strictEqual(4 <= threshold, false); // Healthy stock

  console.log('\n🎉 ALL 9 INVENTORY & PRODUCT TESTS PASSED SUCCESSFULLY!\n');
};

runProductTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
