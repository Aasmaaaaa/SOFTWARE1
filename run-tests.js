const assert = require('node:assert/strict');
const calculator = require('./calculator.js');

const tests = [
  {
    name: 'calculateEmbodiedIntensity sums selected factors',
    run() {
      const value = calculator.calculateEmbodiedIntensity('timber', 'sandwich', 'flat');
      assert.strictEqual(value, 180 + 75 + 50);
    }
  },
  {
    name: 'calculateOperationalIntensity returns configured value',
    run() {
      const value = calculator.calculateOperationalIntensity('heatPump');
      assert.strictEqual(value, 25);
    }
  },
  {
    name: 'total calculations scale with floor area',
    run() {
      const embodied = calculator.calculateEmbodiedTotal('timber', 'brick', 'flat', 120);
      const operational = calculator.calculateOperationalTotal('electricity', 120);
      assert.strictEqual(embodied, (180 + 90 + 50) * 120);
      assert.strictEqual(operational, 50 * 120);
    }
  },
  {
    name: 'buildRecommendation points to lowest impact options',
    run() {
      const recommendation = calculator.buildRecommendation();
      assert.match(recommendation, /timber structure/i);
      assert.match(recommendation, /timber façade/i);
      assert.match(recommendation, /flat roof/i);
      assert.match(recommendation, /heat pump/i);
    }
  },
  {
    name: 'buildSummary assembles readable narrative',
    run() {
      const embodiedIntensity = 280;
      const embodiedTotal = embodiedIntensity * 150;
      const operationalIntensity = 25;
      const operationalTotal = operationalIntensity * 150;
      const text = calculator.buildSummary({
        buildingType: 'residential',
        floorArea: 150,
        embodiedIntensity,
        embodiedTotal,
        operationalIntensity,
        operationalTotal,
        recommendation: 'Use efficient systems.'
      });

      assert.match(text, /150 m² residential project/);
      assert.match(text, /280 kgCO₂e\/m²/);
      assert.match(text, new RegExp(`${embodiedTotal.toLocaleString()} kgCO₂e total`));
      assert.match(text, /Use efficient systems\./);
    }
  },
  {
    name: 'buildDownloadRows returns csv friendly data',
    run() {
      const rows = calculator.buildDownloadRows({
        buildingType: 'office',
        floorArea: 200,
        structure: 'concrete',
        facade: 'brick',
        roof: 'pitched',
        energy: 'gas',
        embodiedIntensity: 495,
        embodiedTotal: 99000,
        operationalIntensity: 80,
        operationalTotal: 16000
      });

      assert.deepStrictEqual(rows[0], ['Item', 'Selection']);
      assert.strictEqual(rows[1][1], 'office');
      assert.strictEqual(rows[3][1], 'Concrete');
      assert.strictEqual(rows[7][1], '495');
      assert.strictEqual(rows[10][1], '16000');
    }
  },
  {
    name: 'invalid option lookups throw helpful errors',
    run() {
      assert.throws(
        () => calculator.calculateOperationalIntensity('coal'),
        /Unknown energy option: coal/
      );
    }
  }
];

let passed = 0;
const failures = [];

for (const test of tests) {
  try {
    test.run();
    passed += 1;
    console.log(`✔ ${test.name}`);
  } catch (error) {
    failures.push({ name: test.name, error });
    console.error(`✖ ${test.name}`);
    console.error(error.stack);
  }
}

if (failures.length > 0) {
  console.error(`\n${failures.length} test(s) failed.`);
  process.exit(1);
}

console.log(`\nAll ${passed} test(s) passed.`);
