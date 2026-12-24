const countriesList = document.querySelector('.countries-list');
const searchInput = document.querySelector('.country-input');
const loading = document.querySelector('.loading');
const loadingSpinner = document.querySelector('.loading-spinner');
const loadingText = document.querySelector('.loading-text');
const error = document.querySelector('.error');


///// ASYNCHRONOUS FUNCTION TO FETCH API COUNTRIES 
let countries;

async function showCountriesList() {
    
    ///// FULFILLED CONDITION
    try {

        

        loading.classList.remove('hide');
        loadingText.textContent = "Loading, please wait..";
    
        const response = await fetch('https://countries.dev/countries');

        if( !response.ok ) {

            throw handleHttpError(response);

        }

        countries = await response.json();

        console.log(countries); 
    
        renderCountries(countries);

    ///// ERROR HANDLING
    } catch (error) {
        
        console.error(error);

        if( error.status !== undefined ) {

            showError(error.message);

        } else if( error.name === "TypeError" ) {

            showError("No internet connection. Please check your network.");

        } else if( error.name === "SyntaxError" ) {

            showError("Invalid JSON format.");

        } else {

            showError("There is an error in this application!");

        }

    ///// FINISHED CONDITION
    } finally {

        loading.classList.add('hide');
        // loading.classList.remove('hide');
        countriesList.classList.remove('hide');
        loading.textContent = '';

    }

}

///// PREVENT FORM DEFAULT
const form = document.querySelector('form');

form.addEventListener('submit', (e) => e.preventDefault());

///// HANDLE ERROR BASED TO ERROR CODE
function handleHttpError(response) {

    let errorMessage = "There is an error!";

    switch(response.status) {

        case 400:
            errorMessage = "Bad request, please try again later.";
            break;
        
        case 404:
            errorMessage = "Data not found!";
            break;

        case 429:
            errorMessage = "Too many requests!";
            break;
        
        case 500:
        case 502:
        case 503:
        case 504:
            errorMessage = "Server error. Please try again later or wait a few minutes.";
            break;

    }

    const error = new Error(errorMessage);
    error.status = response.status;
    return error;

}

///// SHOW ERROR
function showError(message) {

    loading.classList.remove('hide');
    
    error.textContent = message;

    error.classList.remove('hide');

    countriesList.classList.add('hide');

}

const totalCountry = document.querySelector('.total-country');

///// RENDER COUNTRIES LIST
function renderCountries(countryData) {

    if( countryData.length === 0 ) {

        countriesList.textContent = "Opps! Country not found, try to search again.";
        countriesList.classList.add('no-search');
        totalCountry.textContent = '';
 
    } else {

        countriesList.classList.remove('no-search');

        const showCountryCard = countryData.map(country => {

            const {
                
                capital = "-",
                flags: {svg} = {},
                languages = [],
                maps: {googleMaps} = {},
                name: countryname = "-",
                population = 0,
                region = "-",
                subregion = "-",
                timezones = [],
                borders = [],
                alpha3Code,

           } = country;

           const populatCountry = new Intl.NumberFormat("id-ID").format(population);

            return `

                <div class="country-card" data-alpha3-code="${alpha3Code}">

                    <div class="country-flag">
                        <img src="${svg}" class="flag" alt="${countryname}'s Flag" loading="lazy">
                    </div>

                    <div class="country-info">
                        
                        <div class="main-info">

                            <div class="name">
                                <h3 class="country-name">${countryname}</h3>
                            </div>

                            <div class="country-data">
                                <p>Capital: <span class="capital">${capital}</span></p>
                                <p>Region: <span class="region">${region}</span></p>
                                <p>Population: <span class="population">${populatCountry}</span></p>
                            </div>
                            
                        </div>

                        <button type="button" class="see-detail">View Details</button>
                    </div>

                </div>

            `;

        }).join('');

        countriesList.innerHTML = showCountryCard;

        countryData.length === 1 ?
            totalCountry.innerHTML = `<strong>${countryData.length}</strong> Country` 
            :        
            totalCountry.innerHTML = `<strong>${countryData.length}</strong> Countries`;

    }

}

const regionDropdown = document.querySelector('.region-filter');
const sort = document.querySelector('.sort');
let sortedCountries;

///// UPDATE COUNTRIES FUNCTION
function updateCountriesDisplay(countries) {

    const keyword = searchInput.value.trim();

        const keywordLwr = keyword.toLowerCase();

        const countryFilter = regionDropdown.value;
        
        const filteredCountries = countries.filter( country => {
                
            const nameMatch =  country.name.toLowerCase().includes(keywordLwr);
               
            let regionMatch;

            if( countryFilter === "all" ) {

                regionMatch = true;
                
            } else {

                regionMatch = country.region === countryFilter;

            }

            return nameMatch && regionMatch;

        }); 
            
    sortBy(filteredCountries);
    renderCountries(sortedCountries);
    

}

let sortDirection = "asc";

///// SORT BY COUNTRY/POPULATION FUNCTION
function sortBy(countries) {

    const countriesCopy = [...countries];

    const sortByDropdown = sort.value;

    console.log(sortByDropdown);

    if( sortByDropdown === "country" ) {

        if( sortDirection === "asc" ) {
            
            countriesCopy.sort( (a, b) => a.name.localeCompare(b.name) );

        }
        
        if( sortDirection === "desc" ) {

            countriesCopy.sort( (a, b) => b.name.localeCompare(a.name) );

        }

    } else if( sortByDropdown === "population" ) {

        countriesCopy.sort( (a, b) =>  {

            if( a.population === null && b.population === null ) return 0;

            if( a.population === null ) return 1;
            
            if( b.population === null ) return -1;

            return sortDirection === "asc" ? a.population - b.population : b.population - a.population;

        });

    } else {

        countriesCopy.sort( (a, b) => a.name.localeCompare(b.name) );

    }

    return sortedCountries = countriesCopy;

}

///// SEARCH INPUT EVENT LISTENER
searchInput.addEventListener('input', () => {

        

        updateCountriesDisplay(countries);

});

regionDropdown.addEventListener('change', () => {

    updateCountriesDisplay(countries);
    

});

///// SORT EVENT LISTENER
sort.addEventListener('change', () => {

    updateCountriesDisplay(countries)

});

///// ASCENDING & DESCENDING BUTTON EVENT LISTENER 
const ascDescBtn = document.querySelector('.asc-desc-btn');

ascDescBtn.addEventListener('click', () => {

    const btnDirection = ascDescBtn.dataset.direction;

    if( btnDirection === "asc" ) {

        ascDescBtn.title = "Sort Ascending";
        ascDescBtn.dataset.direction = "desc";
        sortDirection = "desc";
        ascDescBtn.classList.add('active');
        
    } else if( btnDirection === "desc" ) {
        
        ascDescBtn.title = "Sort Descending";
        ascDescBtn.dataset.direction = "asc";
        sortDirection = "asc";
        ascDescBtn.classList.remove('active');
        
    }
    
    updateCountriesDisplay(countries);
});

///// TO TOP BUTTON ACTION & NAVBAR STYLE
const toTopBtn = document.querySelector('.to-top-btn');
const mainContent = document.querySelector('.content');
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {

    toTopBtn.classList.toggle('show', window.scrollY > mainContent.offsetTop);

    navbar.classList.toggle('is-scroll', window.scrollY > 70);

});

///// EVENT DELEGATION FOR MODAL DIALOG
const overlay = document.querySelector('.overlay');

countriesList.addEventListener('click', (e) => {

    const countryCard = e.target.closest('.country-card');
    const seeDetailBtn = e.target.closest('.see-detail');
    
    console.log(countryCard);

    if( !seeDetailBtn ) return;

    if( !countryCard ) return;
    
    if( seeDetailBtn ) {

        const dataAlpha3Code = countryCard.dataset.alpha3Code;
        
        overlay.classList.add('show');

        const findCountry = countries.find( country => {

            return country.alpha3Code === dataAlpha3Code;

        });
        
        const countryBorder = getBordersCountries(findCountry);

        const headerCountry = document.querySelector('.header-country-name');
        const dataCountryFlag = document.querySelector('.data-country-flag');
        const dataCountryMaps = document.querySelector('.data-country-maps');
        const dataCountryName = document.querySelector('.data-country-name p');
        const dataCountryRegion = document.querySelector('.data-country-region p');
        const dataCountrySubregion = document.querySelector('.data-country-subregion p');
        const dataCountryCapital = document.querySelector('.data-country-capital p');
        const dataCountryPopulation = document.querySelector('.data-country-population p');
        const dataCountryLanguages = document.querySelector('.data-country-languages p');
        const dataCountryTimezones = document.querySelector('.data-country-timezones p');
        const dataCountryBorders = document.querySelector('.data-country-borders p');
        
        const populationFormat = new Intl.NumberFormat("id-ID").format(findCountry.population);

        headerCountry.textContent = findCountry.name;
        dataCountryFlag.src = findCountry.flags.svg;
        dataCountryFlag.alt = `${findCountry.name}'s Flag`;
        dataCountryMaps.href = findCountry.maps.googleMaps;
        dataCountryName.textContent = findCountry.name;
        dataCountryRegion.textContent = findCountry.region;
        dataCountrySubregion.textContent = findCountry.subregion;
        dataCountryPopulation.textContent = populationFormat;
        
        if( !findCountry.capital ) {
            
            dataCountryCapital.textContent = "No Capital";
            
        } else {
            
            dataCountryCapital.textContent = findCountry.capital;
            
        }
        
        if( Array.isArray(findCountry.languages) && findCountry.languages.length > 0 ) {
            
            const languagesName = findCountry.languages.map( language => {
                
                return language?.name ?? "";

            });

            const cleanNames = languagesName.filter( lang => {
                    
                return typeof lang === 'string' && lang.trim().length > 0;
                    
            });

            if( cleanNames.length > 0) {
                
                dataCountryLanguages.textContent = cleanNames.join(', ');

            } else {

                dataCountryLanguages.textContent = "No languages";
            }
            
            
        } else {
            
            dataCountryLanguages.textContent = "No languages";

        }
        
        if( Array.isArray(findCountry.timezones) && findCountry.timezones.length >= 1 ) {
            
            dataCountryTimezones.textContent = findCountry.timezones.join(', ');
            
        } else {
            
            dataCountryTimezones.textContent = "No data";

        }

        if( Array.isArray(countryBorder) && countryBorder.length >= 1 ) {

            dataCountryBorders.textContent = countryBorder.join(' - ');

        } else {

            dataCountryBorders.textContent = "No land borders";
        }

    }

});

///// CLOSE MODAL DIALOG WHEN CLICK ON OVERLAY
overlay.addEventListener('click', (e) => {

    if( !e.target.closest('.modal') ) {

        overlay.classList.remove('show');
        
    }
    
});

///// CLOSE MODAL DIALOG WHEN HIT ON ESC BUTTON
document.addEventListener('keydown', (e) => {

    if( e.key === "Escape" ) overlay.classList.remove('show');

});

///// MODAL DIALOG CLOSE BUTTON
const modalCloseBtn = document.querySelector('.modal-close-btn');

modalCloseBtn.addEventListener('click', () => {
    
    overlay.classList.remove('show');

});

///// CONVERSION BORDER CODE TO COUNTRY NAME
function getBordersCountries(selectedCountries) {

    let countriesBorders = selectedCountries.borders;

    console.log(countriesBorders);

    if( !Array.isArray(countriesBorders)  ) {

        countriesBorders = [];
    
    } 

    const borderNames = countriesBorders.map( border => {

        const findBorderCountry = countries.find( country => {

            return country.alpha3Code === border;

        });
        
        if( findBorderCountry ) return findBorderCountry.name;
            else return border;

    });

    console.log(borderNames);
    
    return borderNames;

}

///// THEME TOGGLE ACTION
const themeBtn = document.querySelector('.theme-button');
const lightThemeIcon = document.querySelector('.light-icon');
const darkThemeIcon = document.querySelector('.dark-icon');
const themeIcon = document.querySelector('.theme-icon');

let theme = localStorage.getItem('theme');

if( !theme ) {

    localStorage.setItem('theme', 'light');
    
}


///// DARK MODE CONDITION
if( theme === 'dark' ) {
    
    document.documentElement.classList.add('dark');
    
} else {
    
    document.documentElement.classList.remove('dark');
    
}

///// THEME BUTTON EVENT CLICK
themeBtn.addEventListener('click', () => {
        
    document.documentElement.classList.toggle('dark');

    localStorage.setItem(
        'theme', 
        document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    );

    // console.log(dataThemeBtn);

});



///// SHOW RESULT FROM FETCH API PROCCESS
showCountriesList();



