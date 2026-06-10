import axios from 'axios';

const OPENWEATHER_API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;

export interface WeatherData {
  temp: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  uvi: number;
  visibility: number;
  description: string;
  icon: string;
  sunrise: number;
  sunset: number;
}

export interface ForecastData {
  dt: number;
  temp: number;
  description: string;
  icon: string;
  pop: number; // Probability of precipitation
}

export const fetchWeather = async (lat: number, lon: number) => {
  if (!OPENWEATHER_API_KEY || OPENWEATHER_API_KEY === 'placeholder-openweather-api-key') {
    // Return dummy data if no key is provided
    return getDummyWeatherData();
  }

  try {
    // OneCall API provides current, minutely, hourly, and daily in one call.
    // Note: OneCall 3.0 requires a subscription, but standard weather/forecast are free.
    // Using standard endpoints for free tier compatibility.
    
    const [currentRes, forecastRes] = await Promise.all([
      axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`),
      axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`)
    ]);

    const current = currentRes.data;
    const weatherData: WeatherData = {
      temp: Math.round(current.main.temp),
      feels_like: Math.round(current.main.feels_like),
      humidity: current.main.humidity,
      wind_speed: current.wind.speed,
      uvi: 0, // UV Index requires OneCall or separate UV API
      visibility: current.visibility,
      description: current.weather[0].description,
      icon: current.weather[0].icon,
      sunrise: current.sys.sunrise,
      sunset: current.sys.sunset,
    };

    const hourlyForecast: ForecastData[] = forecastRes.data.list.slice(0, 8).map((item: any) => ({
      dt: item.dt,
      temp: Math.round(item.main.temp),
      description: item.weather[0].description,
      icon: item.weather[0].icon,
      pop: Math.round((item.pop || 0) * 100),
    }));

    return { current: weatherData, hourly: hourlyForecast };
  } catch (error) {
    console.error("Error fetching weather:", error);
    return getDummyWeatherData(); // Fallback to dummy data on failure
  }
};

const getDummyWeatherData = () => {
  return {
    current: {
      temp: 28,
      feels_like: 31,
      humidity: 65,
      wind_speed: 12,
      uvi: 6,
      visibility: 10000,
      description: 'partly cloudy',
      icon: '02d',
      sunrise: Date.now() / 1000 - 10000,
      sunset: Date.now() / 1000 + 30000,
    },
    hourly: Array.from({ length: 8 }).map((_, i) => ({
      dt: Date.now() / 1000 + (i * 3600),
      temp: 28 + (i % 3 === 0 ? 1 : 0),
      description: 'clear sky',
      icon: '01d',
      pop: i === 2 ? 80 : 10,
    }))
  };
};

export const generateFarmingInsights = (weather: WeatherData, pop: number) => {
  const insights = [];

  // Irrigation Advisory
  if (pop > 60) {
    insights.push({ type: 'irrigation', title: 'Skip Irrigation', description: 'High chance of rain today. Save water and skip manual irrigation.', color: 'bg-blue-100 text-blue-700' });
  } else if (weather.temp > 35 && weather.humidity < 40) {
    insights.push({ type: 'irrigation', title: 'Heavy Irrigation Needed', description: 'High heat and low humidity. Ensure crops are well watered.', color: 'bg-red-100 text-red-700' });
  } else {
    insights.push({ type: 'irrigation', title: 'Standard Irrigation', description: 'Conditions are optimal. Maintain regular watering schedule.', color: 'bg-green-100 text-green-700' });
  }

  // Crop Warnings
  if (weather.wind_speed > 30) {
    insights.push({ type: 'warning', title: 'Strong Winds', description: 'Protect tall crops and secure equipment.', color: 'bg-orange-100 text-orange-700' });
  }
  
  if (weather.temp < 10) {
    insights.push({ type: 'warning', title: 'Frost Risk', description: 'Temperature dropping. Cover sensitive crops overnight.', color: 'bg-indigo-100 text-indigo-700' });
  }

  return insights;
};
