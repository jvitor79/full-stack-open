const CountriesForm = ({ searchCountryName, handleSearchChange }) => {
    return (
        <div>
            <h3>Find countries:</h3>
            <input type="text" value={searchCountryName} onChange={handleSearchChange} />
        </div>
    )
}

export default CountriesForm