import { useEffect, useState } from 'react'
import weatherService from '../services/weather'

const WeatherDisplay = ({ country }) => {
    const [weatherData, setWeatherData] = useState(null)


    useEffect(() => {
        weatherService.fetchWeatherData(country)
            .then(data => {
                setWeatherData(data)
            })
            .catch(error => console.error('Error fetching weather data:', error))
    }, [country])

    if (!weatherData) {
        return null
    }

    console.log(weatherData[0].periods[0].icon)

    return (
        <div>
            <h2>Weather in {country.name.common}</h2>
            <p>Temperature: {weatherData[0].periods[0].avgTempC}°C</p>
            <p>Wind: {weatherData[0].periods[0].windSpeedMaxKPH} km/h</p>
            <img src={`src/assets/Aeris_WxIcons_55x55/${weatherData[0].periods[0].icon}`} alt="Weather icon" />
            <p>Condition: {weatherData[0].periods[0].weather}</p>
            <br /><br />
        </div>
    )
}

export default WeatherDisplay