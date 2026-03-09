# Snow Day Calculator

## Overview

Snow Day Calculator is a web-based application that helps USA students predict school closures due to winter weather conditions. Users enter their ZIP code to receive weather forecasts and probability calculations for potential snow days. The application uses real-time weather data to analyze factors like temperature, snowfall, and wind conditions to provide accurate school closure predictions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Static HTML Website**: Multi-page application with dedicated pages for home, about, FAQ, and privacy policy
- **Responsive Design**: Mobile-first approach using CSS Grid and Flexbox for cross-device compatibility
- **Vanilla JavaScript**: Pure JavaScript implementation without frameworks for lightweight performance
- **Modular Code Structure**: Separated concerns with dedicated files for calculator logic (`calculator.js`) and general functionality (`main.js`)

### User Interface Design
- **Modern CSS Styling**: Custom CSS with gradient backgrounds, backdrop filters, and smooth animations
- **Icon Integration**: Font Awesome icons for visual enhancement
- **Typography**: Google Fonts (Poppins) for consistent, readable typography
- **Interactive Elements**: Smooth scrolling, mobile navigation toggle, and scroll-based animations

### Weather Data Integration
- **WeatherAPI Service**: Integration with WeatherAPI.com for real-time weather forecasting
- **ZIP Code Validation**: Client-side validation for US ZIP code format (5-digit pattern)
- **Forecast Analysis**: 2-day weather forecast retrieval with AQI and alerts disabled for focused data

### Calculation Engine
- **Probability Algorithm**: Custom snow day probability calculation based on multiple weather factors
- **Factor Analysis**: Multi-criteria evaluation including temperature, snowfall, and wind conditions
- **Result Display**: Dynamic result presentation with weather data visualization

### Performance Optimizations
- **Intersection Observer API**: Efficient scroll-based animations to reduce performance impact
- **Backdrop Blur Effects**: Modern CSS effects for visual appeal while maintaining performance
- **Lightweight Architecture**: No external frameworks to minimize bundle size and loading times

## External Dependencies

### Weather Data Provider
- **WeatherAPI.com**: Primary weather data source providing forecast information
  - API endpoint: `https://api.weatherapi.com/v1/forecast.json`
  - Features: 2-day forecasts, location-based queries via ZIP code
  - Authentication: API key-based access

### Content Delivery Networks
- **Font Awesome 6.0.0**: Icon library hosted via CDN
  - Source: `https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css`
- **Google Fonts**: Typography service for Poppins font family
  - Source: `https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap`

### Browser APIs
- **Intersection Observer API**: For scroll-based animations and performance optimization
- **Fetch API**: For making HTTP requests to weather service
- **DOM APIs**: For dynamic content manipulation and user interaction handling