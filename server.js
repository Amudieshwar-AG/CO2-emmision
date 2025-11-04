// server/server.js

const express = require('express');
const path = require('path');
const cors = require('cors');
const multer = require('multer');
const Papa = require('papaparse');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware ---
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
const upload = multer({ storage: multer.memoryStorage() });

// --- API Endpoints ---

// 1. GET Endpoint to provide global data
app.get('/api/global-data', (req, res) => {
    // UPDATED: Add a slight random value to simulate a live update
    const liveCO2PPM = 421.5 + (Math.random() * 0.2);

    const globalData = {
        co2PPM: parseFloat(liveCO2PPM.toFixed(2)), // Send as a number with 2 decimal places
        annualEmissionsGT: 36.8,
        perCapitaTons: 4.8,
        historical: [
            { year: 1950, ppm: 311.3 }, { year: 1960, ppm: 316.9 },
            { year: 1970, ppm: 325.7 }, { year: 1980, ppm: 338.7 },
            { year: 1990, ppm: 354.2 }, { year: 2000, ppm: 369.4 },
            { year: 2010, ppm: 389.9 }, { year: 2020, ppm: 414.2 },
            { year: 2025, ppm: parseFloat(liveCO2PPM.toFixed(2)) }
        ],
        sectors: {
            labels: ['Energy (Power, Heat, Buildings)', 'Industry', 'Transport', 'Agriculture', 'Other'],
            percentages: [73.2, 5.2, 16.2, 3.9, 1.5],
            colors: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6']
        },
        topEmitters: [
            { rank: 1, country: 'China', share: 30.9 },
            { rank: 2, country: 'United States', share: 13.5 },
            { rank: 3, country: 'India', share: 7.3 },
            { rank: 4, country: 'Russia', share: 4.7 },
            { rank: 5, country: 'Japan', share: 2.9 },
            { rank: 6, country: 'Iran', share: 2.0 },
            { rank: 7, country: 'Germany', share: 1.8 },
            { rank: 8, country: 'Indonesia', share: 1.7 },
            { rank: 9, country: 'South Korea', share: 1.7 },
            { rank: 10, country: 'Saudi Arabia', share: 1.6 }
        ]
    };

    // UPDATED: Simulate a 1-second network delay to see loading animations
    setTimeout(() => {
        res.json(globalData);
    }, 1000);
});

// 2. POST Endpoint to analyze custom data
app.post('/api/analyze', upload.single('dataFile'), (req, res) => {
    // (The logic for this endpoint remains the same)
    try {
        let parsedData;
        if (req.file) {
            const fileContent = req.file.buffer.toString('utf8');
            if (req.file.originalname.endsWith('.csv')) {
                parsedData = Papa.parse(fileContent, { header: true, skipEmptyLines: true }).data;
            } else if (req.file.originalname.endsWith('.json')) {
                parsedData = JSON.parse(fileContent);
            } else {
                return res.status(400).json({ message: 'Unsupported file type.' });
            }
        } else if (req.body.pastedData) {
            const { pastedData, format } = req.body;
            if (format === 'csv') {
                parsedData = Papa.parse(pastedData, { header: true, skipEmptyLines: true }).data;
            } else {
                parsedData = JSON.parse(pastedData);
            }
        } else {
            return res.status(400).json({ message: 'No data provided.' });
        }

        let totalEmissions = 0;
        let totalPopulation = 0;
        const sectorCounts = {};
        parsedData.forEach(item => {
            totalEmissions += parseFloat(item.emissions_tons) || 0;
            totalPopulation += parseInt(item.population, 10) || 0;
            if (item.sector) {
                const sector = item.sector.trim();
                sectorCounts[sector] = (sectorCounts[sector] || 0) + (parseFloat(item.emissions_tons) || 0);
            }
        });
        const perCapita = totalPopulation > 0 ? totalEmissions / totalPopulation : 0;
        const results = {
            perCapita,
            totalEmissions,
            sectorData: { labels: Object.keys(sectorCounts), values: Object.values(sectorCounts) },
        };
        
        // UPDATED: Simulate a 1.5-second processing delay
        setTimeout(() => {
            res.json(results);
        }, 1500);

    } catch (error) {
        console.error('Error processing data:', error);
        res.status(500).json({ message: 'Error parsing or processing your data.', details: error.message });
    }
});

// --- Start Server ---
app.listen(PORT, () => {
    console.log(`Server is running! Open http://localhost:${PORT} in your browser.`);
});