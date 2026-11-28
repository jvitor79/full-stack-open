import axios from 'axios'

const client_id = import.meta.env.VITE_WEATHER_CLIENT_ID
const client_secret = import.meta.env.VITE_WEATHER_CLIENT_SECRET

const fetchWeatherData = (country) => {
    return axios.get(`https://data.api.xweather.com/forecasts/${country.latlng[0]},${country.latlng[1]}?client_id=${client_id}&client_secret=${client_secret}`)
        .then(response => response.data.response)
        .catch(error => console.error('Error fetching weather data:', error))
}

export default { fetchWeatherData }