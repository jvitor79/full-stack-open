const baseUrl = 'https://studies.cs.helsinki.fi/restcountries/api'

const getAllCountries = () => {
    return fetch(`${baseUrl}/all`)
        .then(response => response.json())
}

const getCountryByName = (name) => {
    return fetch(`${baseUrl}/name/${name}`)
        .then(response => response.json())
}

export default { getAllCountries, getCountryByName }
