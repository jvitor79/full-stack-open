import WeatherDisplay from './WeatherDisplay'

const CountriesDisplay = ({ countriesData, searchCountryName, handleShow }) => {

    if (!searchCountryName) {
        return <p>Please enter a country name</p>
    }

    const filteredCountries = countriesData.filter(country =>
        country.name.common.toLowerCase().includes(searchCountryName.toLowerCase())
    )

    let filteredCountry = filteredCountries.find(country =>
        country.name.common.toLowerCase() === searchCountryName.toLowerCase()
    )

     if (filteredCountries.length === 1) {
        filteredCountry = filteredCountries[0]
    }

    if (filteredCountry) {
        return (
            <div>
                <h2>{filteredCountry.name.common}</h2>
                <p>Capital: {filteredCountry.capital}</p>
                <p>Population: {filteredCountry.population}</p>
                <p>Area: {filteredCountry.area}</p>
                <p>Region: {filteredCountry.region}</p>
                <h3>Languages</h3>
                <ul>
                    {Object.values(filteredCountry.languages).map(language => (
                        <li key={language}>{language}</li>
                    ))}
                </ul>
                <h3>Flag</h3>
                <img src={filteredCountry.flags.png} alt={`Flag of ${filteredCountry.name.common}`} />
                <WeatherDisplay country={filteredCountry} />
            </div>
        )
    } 
    
    
    if (filteredCountries.length === 0) {
        return <p>No countries found</p>
    } 

    

    if (filteredCountries.length > 1 && filteredCountries.length <= 10) {
        return (
            <>
                <table>
                    <tbody>
                        {filteredCountries.map(country => (
                            <tr key={country.name.common}>
                                <td>
                                    {country.name.common}
                                </td>
                                <td>
                                    <button onClick={() => handleShow(country.name.common)}>Show</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </>
        )
    } 

    return <p>Too many matches, specify another filter</p>
    
}

export default CountriesDisplay