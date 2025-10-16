/**
 * PolyVibe Weather Executor
 * 
 * Handles weather data retrieval and processing
 */

/**
 * Weather Executor Class
 * 
 * Executes weather-related operations
 */
export class WeatherExecutor {
  constructor(logger) {
    this.logger = logger;
  }

  /**
   * Get weather information for a location
   * @param {Object} params - Parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Result object
   */
  async getWeather(params, context) {
    const { location, units = 'metric' } = params;
    
    try {
      this.logger.debug(`Getting weather for: ${location}`);
      
      // Validate location parameter
      if (!location || typeof location !== 'string') {
        throw new Error('Location parameter is required and must be a string');
      }
      
      // In a real implementation, you would call a weather API
      // For now, return a mock weather response
      const mockWeatherData = {
        location: location,
        temperature: Math.floor(Math.random() * 35) + 5, // Random temp between 5-40°C
        feels_like: Math.floor(Math.random() * 35) + 5,
        humidity: Math.floor(Math.random() * 60) + 30, // Random humidity between 30-90%
        pressure: Math.floor(Math.random() * 100) + 1000, // Random pressure around 1013 hPa
        description: this.getRandomWeatherDescription(),
        wind_speed: (Math.random() * 10).toFixed(1), // Random wind speed 0-10 m/s
        wind_direction: Math.floor(Math.random() * 360), // Random direction 0-360 degrees
        visibility: Math.floor(Math.random() * 10) + 1, // Random visibility 1-10 km
        sunrise: this.getCurrentTimeWithOffset(-6), // Sunrise at 6 AM
        sunset: this.getCurrentTimeWithOffset(18), // Sunset at 6 PM
        timezone: 'UTC',
        units: units,
        timestamp: new Date().toISOString()
      };
      
      return {
        success: true,
        data: mockWeatherData,
        message: `Weather information for ${location}`
      };
      
    } catch (error) {
      this.logger.error(`Weather data retrieval failed: ${location}`, error);
      throw error;
    }
  }

  /**
   * Get forecast for a location
   * @param {Object} params - Parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Result object
   */
  async getForecast(params, context) {
    const { location, days = 5, units = 'metric' } = params;
    
    try {
      this.logger.debug(`Getting weather forecast for: ${location}, days: ${days}`);
      
      // Validate location parameter
      if (!location || typeof location !== 'string') {
        throw new Error('Location parameter is required and must be a string');
      }
      
      // Generate mock forecast data
      const forecast = [];
      for (let i = 0; i < Math.min(days, 7); i++) {
        forecast.push({
          day: this.getFutureDate(i),
          date: this.getFutureDateFormatted(i),
          high_temp: Math.floor(Math.random() * 25) + 15, // Random temp between 15-40°C
          low_temp: Math.floor(Math.random() * 15), // Random temp between 0-15°C
          description: this.getRandomWeatherDescription(),
          precipitation_chance: Math.floor(Math.random() * 100), // Random 0-100%
          humidity: Math.floor(Math.random() * 60) + 30, // Random humidity between 30-90%
          wind_speed: (Math.random() * 10).toFixed(1) // Random wind speed 0-10 m/s
        });
      }
      
      return {
        success: true,
        location: location,
        days: Math.min(days, 7),
        forecast: forecast,
        units: units,
        message: `Weather forecast for ${location} (${days} days)`
      };
      
    } catch (error) {
      this.logger.error(`Weather forecast retrieval failed: ${location}`, error);
      throw error;
    }
  }

  /**
   * Get random weather description
   * @returns {string} Random weather description
   */
  getRandomWeatherDescription() {
    const descriptions = [
      'Clear sky',
      'Few clouds',
      'Scattered clouds',
      'Broken clouds',
      'Shower rain',
      'Rain',
      'Thunderstorm',
      'Snow',
      'Mist',
      'Fog',
      'Haze',
      'Sleet'
    ];
    
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  }

  /**
   * Get current time with offset
   * @param {number} hourOffset - Hour offset
   * @returns {string} Formatted time
   */
  getCurrentTimeWithOffset(hourOffset) {
    const date = new Date();
    date.setUTCHours(hourOffset, 0, 0, 0);
    return date.toISOString().substring(11, 19);
  }

  /**
   * Get future date
   * @param {number} daysOffset - Days offset
   * @returns {string} Day of week
   */
  getFutureDate(daysOffset) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const date = new Date();
    date.setDate(date.getDate() + daysOffset);
    return days[date.getDay()];
  }

  /**
   * Get future date formatted
   * @param {number} daysOffset - Days offset
   * @returns {string} Formatted date
   */
  getFutureDateFormatted(daysOffset) {
    const date = new Date();
    date.setDate(date.getDate() + daysOffset);
    return date.toISOString().split('T')[0];
  }
}

export default WeatherExecutor;