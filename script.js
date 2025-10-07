const apiKey = "LCc8yC3V8qH2zpKDNlqx2G9jEKIw2kwPOhuNCX2a"; 
const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const imageContainer = document.getElementById("image-content");
const searchHistoryList = document.getElementById("search-history");

document.addEventListener("DOMContentLoaded", () => {
  getCurrentImageOfTheDay();
  addSearchToHistory();
});

async function getCurrentImageOfTheDay() {
  let currentDate = new Date().toISOString().split("T")[0];
  try {
    await getImageData(currentDate);
  } catch (err) {
    console.warn("Today's image not found, loading yesterday's...");
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const fallbackDate = yesterday.toISOString().split("T")[0];
    await getImageData(fallbackDate);
  }
}


form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const date = input.value;
  if (!date) return;

  await getImageOfTheDay(date);
  input.value = "";
});

async function getImageOfTheDay(date) {
  await getImageData(date);
  saveSearch(date);
  addSearchToHistory();
}

async function getImageData(date) {
  try {
    const res = await fetch(
      `https://api.nasa.gov/planetary/apod?api_key=${apiKey}&date=${date}`
    );
    const data = await res.json();

    if (res.status !== 200 || !data.url) {
      throw new Error(data.msg || "No image found for this date.");
    }

    imageContainer.innerHTML = `
      <h3>${data.title || "No Title"} (${data.date})</h3>
      ${
        data.media_type === "image"
          ? `<img src="${data.url}" alt="${data.title}" />`
          : `<iframe src="${data.url}" frameborder="0" allowfullscreen></iframe>`
      }
      <p>${data.explanation || "No description available."}</p>
    `;
  } catch (err) {
    imageContainer.innerHTML = `<p style="color:red;">${err.message}</p>`;
    console.error("Error fetching image:", err);
  }
}

function saveSearch(date) {
  let searches = JSON.parse(localStorage.getItem("searches")) || [];
  if (!searches.includes(date)) {
    searches.push(date);
    localStorage.setItem("searches", JSON.stringify(searches));
  }
}

function addSearchToHistory() {
  let searches = JSON.parse(localStorage.getItem("searches")) || [];
  searchHistoryList.innerHTML = "";

  searches.forEach((date) => {
    const li = document.createElement("li");
    li.textContent = date;
    li.addEventListener("click", () => getImageOfTheDay(date));
    searchHistoryList.appendChild(li);
  });
}
