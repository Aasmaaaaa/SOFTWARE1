(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CarbonCalculator = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  const structureFactors = {
    concrete: { label: "Concrete", value: 350 },
    steel: { label: "Steel", value: 550 },
    timber: { label: "Timber", value: 180 }
  };

  const facadeFactors = {
    brick: { label: "Brick", value: 90 },
    timber: { label: "Timber", value: 60 },
    sandwich: { label: "Sandwich panel", value: 75 }
  };

  const roofFactors = {
    pitched: { label: "Pitched", value: 65 },
    flat: { label: "Flat", value: 50 }
  };

  const energyFactors = {
    electricity: { label: "Electricity", value: 50 },
    gas: { label: "Gas", value: 80 },
    heatPump: { label: "Heat pump", value: 25 }
  };

  const buildingLabels = {
    residential: "residential",
    office: "office",
    commercial: "commercial"
  };

  function requireFactor(factors, key, category) {
    if (!Object.prototype.hasOwnProperty.call(factors, key)) {
      throw new Error(`Unknown ${category} option: ${key}`);
    }
    return factors[key];
  }

  function calculateEmbodiedIntensity(structure, facade, roof) {
    const structureFactor = requireFactor(structureFactors, structure, "structure");
    const facadeFactor = requireFactor(facadeFactors, facade, "facade");
    const roofFactor = requireFactor(roofFactors, roof, "roof");

    return structureFactor.value + facadeFactor.value + roofFactor.value;
  }

  function calculateOperationalIntensity(energy) {
    return requireFactor(energyFactors, energy, "energy").value;
  }

  function calculateEmbodiedTotal(structure, facade, roof, floorArea) {
    return calculateEmbodiedIntensity(structure, facade, roof) * floorArea;
  }

  function calculateOperationalTotal(energy, floorArea) {
    return calculateOperationalIntensity(energy) * floorArea;
  }

  function buildRecommendation() {
    const lowestStructure = Object.values(structureFactors).reduce((lowest, current) =>
      current.value < lowest.value ? current : lowest
    );
    const lowestFacade = Object.values(facadeFactors).reduce((lowest, current) =>
      current.value < lowest.value ? current : lowest
    );
    const lowestRoof = Object.values(roofFactors).reduce((lowest, current) =>
      current.value < lowest.value ? current : lowest
    );
    const lowestEnergy = Object.values(energyFactors).reduce((lowest, current) =>
      current.value < lowest.value ? current : lowest
    );

    return `To minimise impacts, consider pairing a ${lowestStructure.label.toLowerCase()} structure with a ${lowestFacade.label.toLowerCase()} façade, a ${lowestRoof.label.toLowerCase()} roof, and ${lowestEnergy.label.toLowerCase()} for heating.`;
  }

  function buildSummary({
    buildingType,
    floorArea,
    embodiedIntensity,
    embodiedTotal,
    operationalIntensity,
    operationalTotal,
    recommendation
  }) {
    const buildingLabel = requireFactor(buildingLabels, buildingType, "building type");

    return `For a ${floorArea} m² ${buildingLabel} project, embodied carbon intensity is ${embodiedIntensity.toFixed(0)} kgCO₂e/m² (≈ ${embodiedTotal.toLocaleString()} kgCO₂e total) and operational carbon intensity is ${operationalIntensity.toFixed(0)} kgCO₂e/m²/year (≈ ${operationalTotal.toLocaleString()} kgCO₂e/year). ${recommendation}`;
  }

  function buildDownloadRows({
    buildingType,
    floorArea,
    structure,
    facade,
    roof,
    energy,
    embodiedIntensity,
    embodiedTotal,
    operationalIntensity,
    operationalTotal
  }) {
    return [
      ["Item", "Selection"],
      ["Building type", requireFactor(buildingLabels, buildingType, "building type")],
      ["Floor area (m²)", floorArea],
      ["Structure", requireFactor(structureFactors, structure, "structure").label],
      ["Façade", requireFactor(facadeFactors, facade, "facade").label],
      ["Roof", requireFactor(roofFactors, roof, "roof").label],
      ["Heating energy", requireFactor(energyFactors, energy, "energy").label],
      ["Embodied carbon (kgCO₂e/m²)", embodiedIntensity.toFixed(0)],
      ["Embodied carbon total (kgCO₂e)", embodiedTotal.toFixed(0)],
      ["Operational carbon (kgCO₂e/m²/year)", operationalIntensity.toFixed(0)],
      ["Operational carbon total (kgCO₂e/year)", operationalTotal.toFixed(0)]
    ];
  }

  return {
    structureFactors,
    facadeFactors,
    roofFactors,
    energyFactors,
    buildingLabels,
    calculateEmbodiedIntensity,
    calculateOperationalIntensity,
    calculateEmbodiedTotal,
    calculateOperationalTotal,
    buildRecommendation,
    buildSummary,
    buildDownloadRows
  };
});
