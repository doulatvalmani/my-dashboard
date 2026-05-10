// ========== LIVE CLOCK ==========
function updateDateTime() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    const timeStr = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    document.getElementById('datetime').innerHTML = `${dateStr} | ${timeStr}`;
}
setInterval(updateDateTime, 1000);
updateDateTime();

// ========== WELCOME MESSAGE ==========
const welcomeInput = document.getElementById('welcomeInput');
const welcomeMsg = document.getElementById('welcomeMessage');

welcomeInput.addEventListener('input', (e) => {
    const name = e.target.value.trim();
    if (name) {
        welcomeMsg.textContent = `Hello, ${name}! Welcome to iDashboard.`;
    } else {
        welcomeMsg.textContent = `Hello, Guest! Welcome to iDashboard.`;
    }
});

// ========== TO-DO LIST ==========
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addTodo');
const todoList = document.getElementById('todoList');

function saveTodos() {
    const todos = [];
    document.querySelectorAll('#todoList li').forEach(li => {
        todos.push(li.firstChild.textContent.trim());
    });
    localStorage.setItem('iDashboardTodos', JSON.stringify(todos));
}

function addTodo() {
    const task = todoInput.value.trim();
    if (task === '') return;
    
    const li = document.createElement('li');
    li.innerHTML = `${task} <button class="deleteTodo">Delete</button>`;
    
    li.querySelector('.deleteTodo').addEventListener('click', () => {
        li.remove();
        saveTodos();
    });
    
    todoList.appendChild(li);
    todoInput.value = '';
    saveTodos();
}

addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTodo();
});

// Load saved todos
const saved = localStorage.getItem('iDashboardTodos');
if (saved) {
    JSON.parse(saved).forEach(task => {
        const li = document.createElement('li');
        li.innerHTML = `${task} <button class="deleteTodo">Delete</button>`;
        li.querySelector('.deleteTodo').addEventListener('click', () => {
            li.remove();
            saveTodos();
        });
        todoList.appendChild(li);
    });
}

// ========== REAL WEATHER ==========
const API_KEY = "4dfe36ddb7e81c59cf733c9cf784c4ad";

const cityInput = document.getElementById('cityInput');
const getWeatherBtn = document.getElementById('getWeatherBtn');
const weatherResult = document.getElementById('weatherResult');

// Save city when user types
cityInput.addEventListener('change', () => {
    localStorage.setItem('preferredCity', cityInput.value);
});

// Load saved city on page load
const savedCity = localStorage.getItem('preferredCity');
if (savedCity) {
    cityInput.value = savedCity;
}

async function getWeather() {
    const city = cityInput.value.trim();
    if (!city) {
        weatherResult.innerHTML = '<p>⚠️ Please enter a city name</p>';
        return;
    }

    weatherResult.innerHTML = '<p>⏳ Loading weather...</p>';

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('City not found');
        }

        const data = await response.json();

        const cityName = data.name;
        const temp = Math.round(data.main.temp);
        const feelsLike = Math.round(data.main.feels_like);
        const description = data.weather[0].description;
        const humidity = data.main.humidity;
        const icon = data.weather[0].icon;
        const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;

        // Add emoji based on temperature
        let weatherEmoji = "";
        if (temp > 35) weatherEmoji = "🥵🔥";
        else if (temp > 25) weatherEmoji = "☀️😎";
        else if (temp > 15) weatherEmoji = "🌤️👍";
        else if (temp > 5) weatherEmoji = "🧥❄️";
        else weatherEmoji = "🥶⛄";

        weatherResult.innerHTML = `
            <div style="text-align: center;">
                <div style="font-size: 3rem;">${weatherEmoji}</div>
                <img src="${iconUrl}" alt="${description}" style="width: 60px;">
                <h3>${cityName}</h3>
                <p style="font-size: 2rem; margin: 0;">${temp}°C</p>
                <p>Feels like: ${feelsLike}°C</p>
                <p>${description}</p>
                <p>💧 Humidity: ${humidity}%</p>
            </div>
        `;
    } catch (error) {
        weatherResult.innerHTML = `<p>❌ Error: ${error.message}. Try another city.</p>`;
    }
}

getWeatherBtn.addEventListener('click', getWeather);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') getWeather();
});

// Auto-load weather when page loads
setTimeout(() => {
    getWeather();
}, 500);