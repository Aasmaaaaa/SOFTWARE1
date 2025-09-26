if (!window.CarbonCalculator) {
  throw new Error("CarbonCalculator helpers are not available.");
}

const {
  calculateEmbodiedIntensity,
  calculateOperationalIntensity,
  calculateEmbodiedTotal,
  calculateOperationalTotal,
  buildRecommendation,
  buildSummary,
  buildDownloadRows
} = window.CarbonCalculator;

let chartInstance;

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("carbon-form");
  const embodiedValue = document.getElementById("embodied-value");
  const operationalValue = document.getElementById("operational-value");
  const summaryText = document.getElementById("summary-text");
  const resultsContent = document.getElementById("results-content");
  const placeholderText = document.getElementById("placeholder-text");
  const downloadButton = document.getElementById("download-button");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const buildingType = form.elements["buildingType"].value;
    const floorArea = Number(form.elements["floorArea"].value);
    const structure = form.elements["structure"].value;
    const facade = form.elements["facade"].value;
    const roof = form.elements["roof"].value;
    const energy = form.elements["energy"].value;

    if (!buildingType || !floorArea || !structure || !facade || !roof || !energy) {
      return;
    }

    const embodiedPerSquareMeter = calculateEmbodiedIntensity(
      structure,
      facade,
      roof
    );
    const operationalPerSquareMeter = calculateOperationalIntensity(energy);

    const embodiedTotal = calculateEmbodiedTotal(
      structure,
      facade,
      roof,
      floorArea
    );
    const operationalTotal = calculateOperationalTotal(energy, floorArea);

    embodiedValue.textContent = embodiedPerSquareMeter.toFixed(0);
    operationalValue.textContent = operationalPerSquareMeter.toFixed(0);

    const recommendation = buildRecommendation();
    summaryText.textContent = buildSummary({
      buildingType,
      floorArea,
      embodiedIntensity: embodiedPerSquareMeter,
      embodiedTotal,
      operationalIntensity: operationalPerSquareMeter,
      operationalTotal,
      recommendation
    });

    updateChart(embodiedPerSquareMeter, operationalPerSquareMeter);

    resultsContent.classList.remove("hidden");
    placeholderText.classList.add("hidden");

    downloadButton.onclick = () =>
      downloadResults(
        buildDownloadRows({
          buildingType,
          floorArea,
          structure,
          facade,
          roof,
          energy,
          embodiedIntensity: embodiedPerSquareMeter,
          embodiedTotal,
          operationalIntensity: operationalPerSquareMeter,
          operationalTotal
        })
      );
  });
});

function updateChart(embodied, operational) {
  const canvas = document.getElementById("carbon-chart");
  const data = {
    labels: ["Embodied carbon", "Operational carbon"],
    datasets: [
      {
        label: "kgCO₂e/m²",
        data: [embodied, operational],
        backgroundColor: [
          "rgba(37, 99, 235, 0.7)",
          "rgba(56, 189, 248, 0.7)"
        ],
        borderRadius: 12,
        borderSkipped: false
      }
    ]
  };

  if (chartInstance) {
    chartInstance.data = data;
    chartInstance.update();
    return;
  }

  chartInstance = new Chart(canvas, {
    type: "bar",
    data,
    options: {
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label(context) {
              return `${context.parsed.y.toFixed(0)} kgCO₂e/m²`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: "kgCO₂e per m²"
          }
        }
      }
    }
  });
}

function downloadResults(lines) {
  const csvContent = lines.map((line) => line.join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv" });
  const link = document.createElement("a");
  const timestamp = new Date().toISOString().split("T")[0];

  link.href = URL.createObjectURL(blob);
  link.download = `carbon-estimate-${timestamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}
