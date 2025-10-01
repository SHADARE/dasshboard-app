const loadingMessage = document.getElementById('loadingMessage');
const priceChart = document.getElementById('priceChart').getContext('2d');
const cryptoSelect = document.getElementById('cryptoSelect');
const timeframeSelect = document.getElementById('timeframeSelect');

const currentPriceElement = document.getElementById('currentPrice');
const priceChangeElement = document.getElementById('priceChange');
const marketCapElement = document.getElementById('marketCap');

let myChart;

async function fetchMetrics(coinId) {
    try {
        const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd&include_market_cap=true&include_24hr_change=true`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        const metrics = data[coinId];

        currentPriceElement.textContent = `$${metrics.usd.toFixed(2)}`;
        marketCapElement.textContent = `$${metrics.usd_market_cap.toLocaleString()}`;

        const change24h = metrics.usd_24h_change.toFixed(2);
        priceChangeElement.textContent = `${change24h}%`;
        
        priceChangeElement.classList.remove('positive', 'negative');
        if (change24h >= 0) {
            priceChangeElement.classList.add('positive');
        } else {
            priceChangeElement.classList.add('negative');
        }

    } catch (error) {
        console.error("Could not fetch metrics:", error);
        currentPriceElement.textContent = 'N/A';
        priceChangeElement.textContent = 'N/A';
        marketCapElement.textContent = 'N/A';
    }
}

async function fetchDataAndCreateChart(coinId, days) {
    try {
        loadingMessage.style.display = 'block';
        priceChart.canvas.style.display = 'none';

        const response = await fetch(`https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        const prices = data.prices;

        const labels = prices.map(price => new Date(price[0]).toLocaleDateString());
        const dataPoints = prices.map(price => price[1]);

        loadingMessage.style.display = 'none';
        priceChart.canvas.style.display = 'block';

        if (myChart) {
            myChart.destroy();
        }
        
        myChart = new Chart(priceChart, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: `${coinId.charAt(0).toUpperCase() + coinId.slice(1)} Price (USD)`,
                    data: dataPoints,
                    borderColor: '#4caf50',
                    borderWidth: 2,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: '#e0e0e0' }
                    },
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: '#e0e0e0' }
                    }
                },
                plugins: {
                    legend: {
                        labels: { color: '#e0e0e0' }
                    }
                }
            }
        });

    } catch (error) {
        console.error("Could not fetch data:", error);
        loadingMessage.textContent = 'Failed to load data. Please try again later.';
        loadingMessage.style.display = 'block';
        priceChart.canvas.style.display = 'none';
    }
}

function initializeDashboard() {
    const selectedCoin = cryptoSelect.value;
    const selectedTimeframe = timeframeSelect.value;
    fetchMetrics(selectedCoin);
    fetchDataAndCreateChart(selectedCoin, selectedTimeframe);
}

cryptoSelect.addEventListener('change', initializeDashboard);
timeframeSelect.addEventListener('change', initializeDashboard);

initializeDashboard();