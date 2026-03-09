// Main JavaScript file for Snow Day Calculator
document.addEventListener('DOMContentLoaded', function() {
    // Mobile navigation toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close mobile menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.content-card, .weather-card, .faq-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
    
    // Add loading state management
    window.showLoading = function() {
        const loading = document.getElementById('loading');
        const error = document.getElementById('error');
        if (loading) loading.classList.remove('hidden');
        if (error) error.classList.add('hidden');
    };
    
    window.hideLoading = function() {
        const loading = document.getElementById('loading');
        if (loading) loading.classList.add('hidden');
    };
    
    window.showError = function(message) {
        const error = document.getElementById('error');
        const errorText = document.getElementById('errorText');
        const loading = document.getElementById('loading');
        
        if (loading) loading.classList.add('hidden');
        if (error && errorText) {
            errorText.textContent = message;
            error.classList.remove('hidden');
        }
    };
    
    // Form validation
    const zipcodeInput = document.getElementById('zipcode');
    if (zipcodeInput) {
        zipcodeInput.addEventListener('input', function() {
            // Remove non-numeric characters
            this.value = this.value.replace(/[^0-9]/g, '');
            
            // Limit to 5 digits
            if (this.value.length > 5) {
                this.value = this.value.slice(0, 5);
            }
            
            // Clear previous errors when user starts typing
            const error = document.getElementById('error');
            if (error && !error.classList.contains('hidden')) {
                error.classList.add('hidden');
            }
        });
        
        // Submit on Enter key
        zipcodeInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const checkButton = document.getElementById('checkWeather');
                if (checkButton) {
                    checkButton.click();
                }
            }
        });
    }
    
    // Utility functions for weather data display
    window.updateWeatherDisplay = function(data) {
        try {
            const current = data.current;
            const forecast = data.forecast.forecastday[1]; // Tomorrow's forecast
            const location = data.location;
            
            // Update location name
            const locationName = document.getElementById('locationName');
            if (locationName) {
                locationName.textContent = `${location.name}, ${location.region}`;
            }
            
            // Update current weather
            document.getElementById('currentTemp').textContent = `${Math.round(current.temp_f)}°F`;
            document.getElementById('currentCondition').textContent = current.condition.text;
            document.getElementById('visibility').textContent = `${current.vis_miles} mi`;
            document.getElementById('windSpeed').textContent = `${Math.round(current.wind_mph)} mph`;
            document.getElementById('humidity').textContent = `${current.humidity}%`;
            
            // Update tomorrow's forecast
            document.getElementById('tomorrowHigh').textContent = `${Math.round(forecast.day.maxtemp_f)}°F`;
            document.getElementById('tomorrowLow').textContent = `${Math.round(forecast.day.mintemp_f)}°F`;
            document.getElementById('tomorrowCondition').textContent = forecast.day.condition.text;
            document.getElementById('snowChance').textContent = `${forecast.day.daily_chance_of_snow}%`;
            document.getElementById('precipChance').textContent = `${forecast.day.daily_chance_of_rain}%`;
            
            // Calculate snow amount (if available)
            const snowAmount = forecast.day.totalsnow_cm ? 
                (forecast.day.totalsnow_cm * 0.393701).toFixed(1) : '0.0';
            document.getElementById('snowAmount').textContent = `${snowAmount} in`;
            
            return true;
        } catch (error) {
            console.error('Error updating weather display:', error);
            return false;
        }
    };
    
    // Update probability circle animation
    window.updateProbabilityCircle = function(percentage) {
        const circle = document.getElementById('probabilityCircle');
        const text = document.getElementById('probabilityText');
        
        if (circle && text) {
            const degrees = (percentage / 100) * 360;
            circle.style.background = `conic-gradient(#4c6ef5 ${degrees}deg, #e0e7ff ${degrees}deg)`;
            
            // Animate the text
            let current = 0;
            const increment = percentage / 50; // Animation duration
            const timer = setInterval(() => {
                current += increment;
                if (current >= percentage) {
                    current = percentage;
                    clearInterval(timer);
                }
                text.textContent = `${Math.round(current)}%`;
            }, 20);
        }
    };
    
    // Update factors analysis
    window.updateFactorsAnalysis = function(factors) {
        const factorItems = {
            tempFactor: factors.temperature,
            snowFactor: factors.snow,
            windFactor: factors.wind,
            visibilityFactor: factors.visibility
        };
        
        Object.entries(factorItems).forEach(([id, impact]) => {
            const element = document.getElementById(id);
            if (element) {
                const impactBar = element.querySelector('.factor-impact');
                if (impactBar) {
                    // Convert impact to percentage (0-100)
                    const percentage = Math.min(impact * 100, 100);
                    impactBar.style.setProperty('--impact-width', `${percentage}%`);
                    
                    // Add CSS for the animation
                    if (!document.querySelector('#factor-impact-style')) {
                        const style = document.createElement('style');
                        style.id = 'factor-impact-style';
                        style.textContent = `
                            .factor-impact::after {
                                width: var(--impact-width, 0%);
                            }
                        `;
                        document.head.appendChild(style);
                    }
                }
            }
        });
    };
    
    // Update recommendation based on probability
    window.updateRecommendation = function(probability) {
        const title = document.getElementById('recommendationTitle');
        const text = document.getElementById('recommendationText');
        const icon = document.getElementById('recommendationIcon');
        
        if (!title || !text || !icon) return;
        
        if (probability >= 80) {
            title.textContent = 'Snow Day Likely!';
            text.textContent = 'High probability of school closure due to severe weather conditions. Start planning your snow day activities!';
            icon.innerHTML = '<i class="fas fa-home" style="color: #ef4444;"></i>';
        } else if (probability >= 60) {
            title.textContent = 'Possible Snow Day';
            text.textContent = 'Moderate chance of school closure. Keep checking for official announcements from your school district.';
            icon.innerHTML = '<i class="fas fa-clock" style="color: #eab308;"></i>';
        } else if (probability >= 30) {
            title.textContent = 'Delayed Start Possible';
            text.textContent = 'Low to moderate chance of delays or closure. Weather conditions may affect morning transportation.';
            icon.innerHTML = '<i class="fas fa-exclamation-triangle" style="color: #eab308;"></i>';
        } else {
            title.textContent = 'School As Usual';
            text.textContent = 'Low probability of closure. Weather conditions should not significantly impact school operations.';
            icon.innerHTML = '<i class="fas fa-graduation-cap" style="color: #22c55e;"></i>';
        }
    };
    
    // Show/hide weather results
    window.showWeatherResults = function() {
        const results = document.getElementById('weatherResults');
        if (results) {
            results.classList.remove('hidden');
            results.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };
    
    window.hideWeatherResults = function() {
        const results = document.getElementById('weatherResults');
        if (results) {
            results.classList.add('hidden');
        }
    };
    
    // Enhanced snow animation
    function createSnowflakes() {
        const snowContainer = document.querySelector('.snow-animation');
        if (!snowContainer) return;
        
        // Create additional snowflakes for better effect
        for (let i = 5; i < 15; i++) {
            const snowflake = document.createElement('div');
            snowflake.className = 'snowflake';
            snowflake.innerHTML = ['❄', '❅', '❆'][Math.floor(Math.random() * 3)];
            snowflake.style.left = Math.random() * 100 + '%';
            snowflake.style.animationDuration = (Math.random() * 3 + 2) + 's';
            snowflake.style.animationDelay = Math.random() * 2 + 's';
            snowflake.style.fontSize = (Math.random() * 1 + 1) + 'rem';
            snowContainer.appendChild(snowflake);
        }
    }
    
    // Initialize snow animation on homepage
    if (window.location.pathname === '/' || window.location.pathname.includes('index.html')) {
        createSnowflakes();
    }
    
    // Add keyboard navigation for better accessibility
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            // Close mobile menu if open
            const navMenu = document.querySelector('.nav-menu');
            const hamburger = document.querySelector('.hamburger');
            if (navMenu && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            }
        }
    });
    
    console.log('Snow Day Calculator initialized successfully!');
});
