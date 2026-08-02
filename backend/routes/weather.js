const express = require('express');
const router = express.Router();

const DISTRICT_WEATHER_DATA = {
  Dibrugarh: { temp: 28, humidity: 82, rain_chance: 45, wind_speed: 12, condition: 'Partly Cloudy & Humid', rainfall_mm: 14.2 },
  Jorhat: { temp: 29, humidity: 78, rain_chance: 35, wind_speed: 10, condition: 'Scattered Sunshine', rainfall_mm: 8.5 },
  Darjeeling: { temp: 18, humidity: 88, rain_chance: 65, wind_speed: 15, condition: 'Mist & Light Rain', rainfall_mm: 22.0 },
  Nilgiris: { temp: 20, humidity: 75, rain_chance: 20, wind_speed: 18, condition: 'Cool Breeze & Clear Sky', rainfall_mm: 2.1 },
  Munnar: { temp: 22, humidity: 80, rain_chance: 30, wind_speed: 14, condition: 'Pleasant & Overcast', rainfall_mm: 6.4 },
  Golaghat: { temp: 30, humidity: 84, rain_chance: 50, wind_speed: 11, condition: 'Thunderstorm Expected', rainfall_mm: 28.5 },
  Tezpur: { temp: 29, humidity: 76, rain_chance: 25, wind_speed: 9, condition: 'Sunny with Mild Clouds', rainfall_mm: 3.0 }
};

router.get('/', (req, res) => {
  const district = req.query.district || 'Dibrugarh';
  const data = DISTRICT_WEATHER_DATA[district] || DISTRICT_WEATHER_DATA['Dibrugarh'];

  // Add 4-day forecast preview
  const forecast = [
    { day: 'Today', temp: data.temp, condition: data.condition, rain: `${data.rain_chance}%` },
    { day: 'Tomorrow', temp: data.temp + 1, condition: 'Scattered Showers', rain: '60%' },
    { day: 'Day 3', temp: data.temp - 1, condition: 'Moderate Rain', rain: '75%' },
    { day: 'Day 4', temp: data.temp + 2, condition: 'Sunny & Warm', rain: '15%' }
  ];

  return res.json({
    district,
    current: data,
    forecast,
    agri_advice: data.rain_chance > 50 
      ? 'High probability of rain. Postpone nitrogen fertilizer application to prevent runoff.'
      : 'Favorable conditions for plucking and standard potassium/phosphorus soil feeding.'
  });
});

module.exports = router;
