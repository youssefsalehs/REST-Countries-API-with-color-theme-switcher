let input = document.querySelector(".input input");
let countries = document.querySelector(".countries");
let container = document.querySelector(".container");
let select = document.getElementById("select");
let header = document.getElementsByTagName("header");
let themeBtn = document.getElementsByClassName("theme")[0];
let countryDetails = document.querySelector(".country-details");

const toggleTheme = () => {
  const isDark = document.body.classList.contains("dark");

  if (isDark) {
    document.body.classList.remove("dark");
    document.body.classList.add("light");
    localStorage.setItem("theme", "light");
  } else {
    document.body.classList.remove("light");
    document.body.classList.add("dark");
    localStorage.setItem("theme", "dark");
  }
};

const renderPagination = (data, itemsPerPage = 9, currentPage = 1) => {
  const pagination = document.querySelector(".pagination");
  if (!pagination) return;
  pagination.innerHTML = "";
  const totalPages = Math.ceil(data.length / itemsPerPage);

  if (totalPages <= 1) return;

  function addPageButton(i) {
    const btn = document.createElement("button");
    btn.textContent = i;
    btn.classList.add("page-btn");
    if (i === currentPage) btn.classList.add("active");
    btn.addEventListener("click", () => {
      renderCountries(data, i, itemsPerPage);
    });
    pagination.appendChild(btn);
  }

  if (totalPages === 2) {
    addPageButton(1);
    addPageButton(2);
    return;
  }

  addPageButton(1);

  let start = Math.max(currentPage - 1, 2);
  let end = Math.min(currentPage + 1, totalPages - 1);

  if (currentPage === 1) end = 3;
  if (currentPage === totalPages) start = totalPages - 2;

  for (let i = start; i <= end; i++) {
    addPageButton(i);
  }

  addPageButton(totalPages);
};
const getRegions = (data) => {
  select.innerHTML = '<option value="">Filter by Region</option>';

  const regions = new Set(data.map((country) => country.region));

  regions.forEach((region) => {
    if (!region) return;

    let option = document.createElement("option");
    option.textContent = region;
    option.value = region;
    select.appendChild(option);
  });
};
const getCountryFromURL = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get("name");
};
const savedTheme = localStorage.getItem("theme");

if (savedTheme) {
  document.body.classList.add(savedTheme);
} else {
  document.body.classList.add("light"); // default
}

const getCountries = async () => {
  if (!countries) return;
  try {
    const res = await fetch(
      "https://restcountries.com/v3.1/all?fields=name,flags,population,region,capital",
    );
    const data = await res.json();
    getRegions(data);
    renderCountries(data);
  } catch (err) {
    countries.innerHTML = "<p>Error loading countries.</p>";
  }
};
const getCountry = async () => {
  if (!countryDetails) return;

  const name = getCountryFromURL();
  if (!name) return;

  try {
    const res = await fetch(
      `https://restcountries.com/v3.1/name/${name}?fullText=true`,
    );
    const data = await res.json();
    renderCountry(data[0]);
  } catch {
    countryDetails.innerHTML = "<p>Country not found.</p>";
  }
};
const renderCountries = (data, page = 1, itemsPerPage = 8) => {
  if (!countries) return;
  countries.innerHTML = "";
  const isDark = header[0].classList.contains("dark");
  const start = (page - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const currentData = data.slice(start, end);

  currentData.forEach((country) => {
    let card = document.createElement("div");
    card.classList.add("card");
    card.innerHTML = `
            <div>
                <img src="${country?.flags?.png || country?.flags?.svg}" 
                     alt="${country?.name?.common}-flag">
            </div>
            <div class="details ${isDark ? "dark" : "light"}">
                <h3>${country?.name?.official || country?.name?.common}</h3>
                <p><span>Population: </span>${country?.population}</p>
                <p><span>Region: </span>${country?.region}</p>
                <p><span>Capital: </span>${country?.capital?.[0] || "N/A"}</p>
                <a href='details.html?name=${country?.name?.common}' class='view' class='view' >View Details</a>
            </div>
        `;
    countries.appendChild(card);
  });

  renderPagination(data, itemsPerPage, page);
};
const renderCountry = (data) => {
  const languages = data.languages
    ? Object.values(data.languages).join(", ")
    : "N/A";
  console.log(data);
  const currencies = data.currencies
    ? Object.values(data.currencies)
        .map((cur) => cur.name)
        .join(", ")
    : "N/A";

  countryDetails.innerHTML = `
   <div class="country-image">
    <img src="${data?.flags?.png}" alt="${data?.name?.common}" />
  </div>

  <div class="country-info">
    <h2>${data?.name?.common}</h2>

    <div class="info-grid">
      <ul>
        <li><strong>Native Name:</strong> ${
          Object.values(data?.name?.nativeName)[0]?.common || "N/A"
        }</li>
        <li><strong>Population:</strong> ${data?.population}</li>
        <li><strong>Region:</strong> ${data.region}</li>
        <li><strong>Sub Region:</strong> ${data.subregion || "N/A"}</li>
        <li><strong>Capital:</strong> ${data.capital?.[0] || "N/A"}</li>
      </ul>

      <ul>
        <li><strong>Top Level Domain:</strong> ${data.tld?.[0] || "N/A"}</li>
        <li><strong>Currencies:</strong> ${currencies}</li>
        <li><strong>Languages:</strong> ${languages}</li>
      </ul>
    </div>
  </div>
  `;
};

themeBtn.addEventListener("click", toggleTheme);

select?.addEventListener("change", async (e) => {
  try {
    input.value = "";
    const res = await fetch(
      `https://restcountries.com/v3.1/region/${e.target.value}`,
    );
    const data = await res.json();
    renderCountries(data);
  } catch (err) {
    countries.innerHTML = "<p>Error loading countries.</p>";
  }
});

input?.addEventListener("keyup", async (e) => {
  const value = e.target.value.trim();
  select.value = "";
  if (value.length > 2) {
    try {
      const res = await fetch(
        `https://restcountries.com/v3.1/name/${value}?fields=name,flags,population,region,capital`,
      );
      if (!res.ok) throw new Error();
      const data = await res.json();
      getRegions(data);
      renderCountries(data);
    } catch {
      countries.innerHTML = "<p>No countries found.</p>";
    }
  } else if (value === "") {
    getCountries();
  }
});

getCountries();
getCountry();
