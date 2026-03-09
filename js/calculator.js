// Snow Day Calculator Logic
class SnowDayCalculator {
    constructor() {
        this.apiKey = '033629f406384f35aaf125712251008';
        this.baseUrl = 'https://api.weatherapi.com/v1/forecast.json';
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        const checkButton = document.getElementById('checkWeather');
        if (checkButton) {
            checkButton.addEventListener('click', () => this.checkWeather());
        }
    }
    
    async checkWeather() {
        const zipcode = document.getElementById('zipcode').value.trim();
        
        if (!this.validateZipCode(zipcode)) {
            showError('Please enter a valid 5-digit US ZIP code.');
            return;
        }
        
        try {
            showLoading();
            hideWeatherResults();
            
            const weatherData = await this.fetchWeatherData(zipcode);
            const probability = this.calculateSnowDayProbability(weatherData);
            const factors = this.analyzeFactors(weatherData);
            
            this.displayResults(weatherData, probability, factors);
            hideLoading();
            showWeatherResults();
            
        } catch (error) {
            hideLoading();
            console.error('Weather check error:', error);
            showError('Unable to retrieve weather data. Please check the ZIP code and try again.');
        }
    }
    
    validateZipCode(zipcode) {
        const zipRegex = /^\d{5}$/;
        return zipRegex.test(zipcode);
    }
    
    async fetchWeatherData(zipcode) {
        const url = `${this.baseUrl}?key=${this.apiKey}&q=${zipcode}&days=2&aqi=no&alerts=no`;
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Weather API error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error.message);
        }
        
        return data;
    }
    
    calculateSnowDayProbability(weatherData) {
        try {
            const current = weatherData.current;
            const tomorrow = weatherData.forecast.forecastday[1];
            const location = weatherData.location;
            
            let probability = 0;
            const factors = {
                temperature: 0,
                snow: 0,
                wind: 0,
                visibility: 0,
                timing: 0
            };
            
            // Temperature factor (0-30 points)
            const lowTemp = tomorrow.day.mintemp_f;
            const highTemp = tomorrow.day.maxtemp_f;
            const avgTemp = (lowTemp + highTemp) / 2;
            
            if (avgTemp <= 10) {
                factors.temperature = 30; // Extreme cold
            } else if (avgTemp <= 20) {
                factors.temperature = 25;
            } else if (avgTemp <= 32) {
                factors.temperature = 15; // Freezing
            } else if (avgTemp <= 35) {
                factors.temperature = 8; // Near freezing
            } else {
                factors.temperature = 0;
            }
            
            // Snow accumulation factor (0-35 points)
            const snowAmount = tomorrow.day.totalsnow_cm || 0;
            const snowChance = tomorrow.day.daily_chance_of_snow || 0;
            
            if (snowAmount >= 15) { // 6+ inches
                factors.snow = 35;
            } else if (snowAmount >= 10) { // 4+ inches
                factors.snow = 30;
            } else if (snowAmount >= 5) { // 2+ inches
                factors.snow = 25;
            } else if (snowAmount >= 2.5) { // 1+ inch
                factors.snow = 15;
            } else if (snowChance >= 70) {
                factors.snow = 20;
            } else if (snowChance >= 50) {
                factors.snow = 10;
            } else if (snowChance >= 30) {
                factors.snow = 5;
            }
            
            // Ice/precipitation factor (additional consideration)
            const rainChance = tomorrow.day.daily_chance_of_rain || 0;
            if (avgTemp <= 32 && rainChance > 50) {
                factors.snow += 15; // Ice storm potential
            }
            
            // Wind factor (0-15 points)
            const maxWind = tomorrow.day.maxwind_mph || current.wind_mph || 0;
            if (maxWind >= 35) {
                factors.wind = 15; // Blizzard conditions
            } else if (maxWind >= 25) {
                factors.wind = 10;
            } else if (maxWind >= 15) {
                factors.wind = 5;
            }
            
            // Visibility factor (0-10 points)
            const visibility = current.vis_miles || 10;
            if (visibility <= 0.25) {
                factors.visibility = 10; // Near zero visibility
            } else if (visibility <= 0.5) {
                factors.visibility = 8;
            } else if (visibility <= 1) {
                factors.visibility = 5;
            } else if (visibility <= 2) {
                factors.visibility = 3;
            }
            
            // Regional adjustments
            const state = location.region || '';
            const regionMultiplier = this.getRegionalMultiplier(state);
            
            // Calculate base probability
            probability = factors.temperature + factors.snow + factors.wind + factors.visibility;
            
            // Apply regional multiplier
            probability *= regionMultiplier;
            
            // Timing factor - when does the storm hit?
            const currentHour = new Date().getHours();
            if (currentHour >= 22 || currentHour <= 6) {
                // Overnight storm allows time for snow removal decisions
                factors.timing = 5;
                probability += factors.timing;
            }
            
            // Cap at 95% (schools rarely have 100% certainty)
            probability = Math.min(probability, 95);
            
            // Floor at 0%
            probability = Math.max(probability, 0);
            
            return Math.round(probability);
            
        } catch (error) {
            console.error('Error calculating probability:', error);
            return 0;
        }
    }
    
    getRegionalMultiplier(state) {
        // Different regions have different thresholds for school closures
        const northernStates = ['ME', 'NH', 'VT', 'MA', 'RI', 'CT', 'NY', 'NJ', 'PA', 'OH', 'MI', 'IN', 'IL', 'WI', 'MN', 'IA', 'MO', 'ND', 'SD', 'NE', 'KS'];
        const mountainStates = ['MT', 'ID', 'WY', 'CO', 'UT', 'NV'];
        const southernStates = ['FL', 'GA', 'SC', 'NC', 'VA', 'WV', 'KY', 'TN', 'AL', 'MS', 'AR', 'LA', 'TX', 'OK'];
        const westernStates = ['WA', 'OR', 'CA', 'AZ', 'NM'];
        
        if (southernStates.includes(state)) {
            return 1.5; // Southern states close more easily
        } else if (northernStates.includes(state)) {
            return 0.8; // Northern states are more prepared
        } else if (mountainStates.includes(state)) {
            return 0.9; // Mountain states have experience but challenging terrain
        } else if (westernStates.includes(state)) {
            return 1.2; // Western states vary, generally less snow experience
        }
        
        return 1.0; // Default multiplier
    }
    
    analyzeFactors(weatherData) {
        const current = weatherData.current;
        const tomorrow = weatherData.forecast.forecastday[1];
        
        return {
            temperature: this.normalizeFactorImpact(tomorrow.day.mintemp_f, 50, 0), // 0-50°F scale
            snow: this.normalizeFactorImpact(tomorrow.day.totalsnow_cm || 0, 0, 20), // 0-20cm scale
            wind: this.normalizeFactorImpact(tomorrow.day.maxwind_mph || 0, 0, 50), // 0-50mph scale
            visibility: this.normalizeFactorImpact(current.vis_miles || 10, 10, 0) // 10-0 miles scale (inverted)
        };
    }
    
    normalizeFactorImpact(value, min, max) {
        if (min > max) {
            // Inverted scale (like temperature where lower is worse)
            return Math.max(0, Math.min(1, (min - value) / (min - max)));
        } else {
            // Normal scale (like snow where higher is worse)
            return Math.max(0, Math.min(1, (value - min) / (max - min)));
        }
    }
    
    displayResults(weatherData, probability, factors) {
        // Update weather display
        if (updateWeatherDisplay(weatherData)) {
            // Update probability circle
            updateProbabilityCircle(probability);
            
            // Update recommendation
            updateRecommendation(probability);
            
            // Update factors analysis
            updateFactorsAnalysis(factors);
            
            // Store data for potential future use
            this.lastResult = {
                weatherData,
                probability,
                factors,
                timestamp: new Date()
            };
        } else {
            throw new Error('Failed to display weather data');
        }
    }
    
    // Utility method to get human-readable recommendations
    getRecommendationDetails(probability) {
        if (probability >= 80) {
            return {
                title: 'Snow Day Very Likely',
                message: 'Severe weather conditions expected. High probability of school closure.',
                icon: 'fa-home',
                color: '#ef4444'
            };
        } else if (probability >= 60) {
            return {
                title: 'Snow Day Possible',
                message: 'Significant weather impact expected. Monitor school announcements.',
                icon: 'fa-clock',
                color: '#eab308'
            };
        } else if (probability >= 30) {
            return {
                title: 'Delayed Start Possible',
                message: 'Weather may cause transportation delays. Check for updates.',
                icon: 'fa-exclamation-triangle',
                color: '#eab308'
            };
        } else {
            return {
                title: 'School As Scheduled',
                message: 'Weather conditions should not significantly impact school.',
                icon: 'fa-graduation-cap',
                color: '#22c55e'
            };
        }
    }
    
    // Method to refresh data
    async refreshData() {
        if (this.lastResult && this.lastResult.weatherData) {
            const zipcode = this.lastResult.weatherData.location.name;
            await this.checkWeather();
        }
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.snowDayCalculator = new SnowDayCalculator();
    
    // Add refresh functionality
    const refreshButton = document.createElement('button');
    refreshButton.textContent = 'Refresh Data';
    refreshButton.className = 'btn-secondary';
    refreshButton.style.display = 'none';
    refreshButton.addEventListener('click', () => {
        if (window.snowDayCalculator.lastResult) {
            window.snowDayCalculator.refreshData();
        }
    });
    
    // Add refresh button to results section
    const resultsHeader = document.querySelector('.results-header');
    if (resultsHeader) {
        resultsHeader.appendChild(refreshButton);
    }
    
    console.log('Snow Day Calculator ready!');
});

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SnowDayCalculator;
}
