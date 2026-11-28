import { useEffect, useState } from 'react'
import CountriesForm from './components/CountriesForm'
import CountriesDisplay from './components/CountriesDisplay'
import countriesService from './services/countries_form'

function App() {

  const [searchCountryName, setSearchCountryName] = useState('')
  const [countriesData, setCountriesData] = useState([])

  useEffect(() => {
    countriesService.getAllCountries()
      .then(data => {
        setCountriesData(data)
      })
  }, [])



  const handleShow = (countryName) => {
    setSearchCountryName(countryName)
  }

  const handleSearchChange = (event) => {
    setSearchCountryName(event.target.value)
  }


  return (
    <>
      <h1>Countries Data</h1>
      <CountriesForm 
        searchCountryName={searchCountryName} 
        handleSearch={handleShow} 
        handleSearchChange={handleSearchChange} 
      />
      <br/>
      <CountriesDisplay countriesData={countriesData} searchCountryName={searchCountryName} handleShow={handleShow} />
    </>
  )
}

export default App
