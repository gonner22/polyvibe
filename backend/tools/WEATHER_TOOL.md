# Weather Tool Documentation

## Overview
The Weather Tool provides functionality to retrieve current weather conditions and forecasts for specified locations. This tool can be integrated into applications that need to display weather information to users.

## Features
- Get current weather conditions for a location
- Get weather forecast for upcoming days
- Support for both metric and imperial units
- Detailed weather information including temperature, humidity, wind, and more

## Available Tools

### 1. `get_weather`
Retrieves current weather conditions for a specified location.

**Parameters:**
- `location` (string, required): The location to get weather for (city name, coordinates, etc.)
- `units` (string, optional): Units for temperature and other measurements. Options: 'metric' (default), 'imperial'

**Response:**
```javascript
{
  success: true,
  data: {
    location: "New York",
    temperature: 22,
    feels_like: 24,
    humidity: 65,
    pressure: 1013,
    description: "Clear sky",
    wind_speed: 5.2,
    wind_direction: 180,
    visibility: 10,
    sunrise: "06:45:00",
    sunset: "18:30:00",
    timezone: "UTC",
    units: "metric",
    timestamp: "2024-01-15T10:30:00.000Z"
  },
  message: "Weather information for New York"
}
```

### 2. `get_forecast`
Retrieves weather forecast for a specified location and number of days.

**Parameters:**
- `location` (string, required): The location to get forecast for
- `days` (number, optional): Number of days to forecast (max 7, default 5)
- `units` (string, optional): Units for temperature and other measurements. Options: 'metric' (default), 'imperial'

**Response:**
```javascript
{
  success: true,
  location: "London",
  days: 5,
  forecast: [
    {
      day: "Monday",
      date: "2024-01-15",
      high_temp: 10,
      low_temp: 3,
      description: "Rain",
      precipitation_chance: 80,
      humidity: 75,
      wind_speed: 7.5
    },
    // ... more days
  ],
  units: "metric",
  message: "Weather forecast for London (5 days)"
}
```

## Usage Examples

### Get Current Weather
```javascript
// Get weather in metric units (default)
const weather = await toolRegistry.executeTool('get_weather', {
  location: 'Paris'
}, context);

// Get weather in imperial units
const weather = await toolRegistry.executeTool('get_weather', {
  location: 'New York',
  units: 'imperial'
}, context);
```

### Get Weather Forecast
```javascript
// Get 5-day forecast in metric units (default)
const forecast = await toolRegistry.executeTool('get_forecast', {
  location: 'Tokyo',
  days: 5
}, context);

// Get 3-day forecast in imperial units
const forecast = await toolRegistry.executeTool('get_forecast', {
  location: 'Sydney',
  days: 3,
  units: 'imperial'
}, context);
```

## Implementation Details
- The tool uses mock data for demonstration purposes
- In a real implementation, it would connect to a weather API like OpenWeatherMap or WeatherAPI
- Weather data is cached for 30 minutes for current weather and 60 minutes for forecasts
- The tool includes error handling for invalid locations or API failures

## Security Considerations
- Location input is validated to prevent injection attacks
- No sensitive information is stored or transmitted
- Rate limiting is applied to prevent excessive API usage

## Performance Notes
- Default caching TTLs prevent excessive external API calls
- Response times are optimized with mock data approach
- Efficient data structures for forecast storage

## Future Enhancements
- Integration with real weather API services
- Support for historical weather data
- Weather alerts and notifications
- Precipitation maps and visualizations