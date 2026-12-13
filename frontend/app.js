
const API_BASE = "http://127.0.0.1:8000";

const $ = (selector) => document.querySelector(selector);

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 4000);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

async function apiRequest(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(API_BASE + endpoint, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });
  } catch (error) {
    throw new Error(
      "Cannot connect to FastAPI. Check that your backend is running."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || data.error || `Server error: ${response.status}`
    );
  }

  return data;
}

// NAVIGATION

$("#menuButton").addEventListener("click", () => {
  $("#navLinks").classList.toggle("open");
});

document.querySelectorAll("#navLinks a").forEach(link => {
  link.addEventListener("click", () => {
    $("#navLinks").classList.remove("open");
  });
});

// DESTINATION SHORTCUTS

document.querySelectorAll("[data-place]").forEach(button => {
  button.addEventListener("click", () => {
    const place = button.dataset.place;

    $("#budgetForm [name=destination]").value = place;
    $("#photoForm [name=destination]").value = place;

    $("#planner").scrollIntoView({ behavior: "smooth" });
    showToast(place + " selected for your journey!");
  });
});

// GENERATE ITINERARY

$("#itineraryForm").addEventListener("submit", async event => {
  event.preventDefault();

  const form = new FormData(event.currentTarget);

  const payload = {
    primary_theme: form.get("primary_theme"),
    trip_duration_days: Number(form.get("trip_duration_days")),
    max_places_per_day: Number(form.get("max_places_per_day")),
    start_location: form.get("start_location").trim()
  };

  const button = event.currentTarget.querySelector("button");
  button.disabled = true;
  button.textContent = "Creating your journey...";

  try {
    const data = await apiRequest("/generate-itinerary", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    displayItinerary(data);

    $("#itinerarySection").classList.remove("hidden");

    $("#itinerarySection").scrollIntoView({
      behavior: "smooth"
    });

    showToast("Your itinerary has been generated!");
  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
    button.textContent = "Generate My Itinerary →";
  }
});

function displayItinerary(data) {
  const itinerary = data.itinerary || data;
  const container = $("#itineraryResult");

  container.innerHTML = "";

  const days = Object.entries(itinerary).filter(([key, value]) =>
    /^day\s*\d+/i.test(key) &&
    value &&
    typeof value === "object"
  );

  if (!days.length) {
    container.innerHTML =
      `<div class="day-card">No day-wise itinerary was found in the API response.</div>`;
    return;
  }

  days.forEach(([day, details]) => {
    const places = Array.isArray(details.places)
      ? details.places
      : [];

    const card = document.createElement("article");
    card.className = "day-card";

    card.innerHTML = `
      <h3>${escapeHTML(day)}</h3>

      <p>
        <span class="status-pill">
          ${details.is_feasible === false
            ? "Check travel time"
            : "Suggested travel plan"}
        </span>
        ${details.total_hours != null
          ? `<span> ${escapeHTML(details.total_hours)} estimated hours</span>`
          : ""}
      </p>

      ${places.map(place => `
        <div class="place-item">
          <strong>
            ${escapeHTML(place.place_name || place.name || "Destination")}
          </strong>
          <small>
            ${escapeHTML(place.category || "")}
            ${place.region ? " · " + escapeHTML(place.region) : ""}
          </small>
        </div>
      `).join("")}
    `;

    container.appendChild(card);
  });
}

// PRINT ITINERARY

$("#printButton").addEventListener("click", () => {
  window.print();
});

// BUDGET ESTIMATOR

$("#budgetForm").addEventListener("submit", async event => {
  event.preventDefault();

  const form = new FormData(event.currentTarget);

  const payload = {
    destination: form.get("destination").trim(),
    travel_style: form.get("travel_style"),
    season: form.get("season"),
    duration_days: Number(form.get("duration_days")),
    group_size: Number(form.get("group_size"))
  };

  const button = event.currentTarget.querySelector("button");
  button.disabled = true;
  button.textContent = "Calculating your budget...";

  try {
    const data = await apiRequest("/estimate-budget", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    displayBudget(data);

    showToast("Your budget estimate is ready!");
  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
    button.textContent = "Calculate My Budget →";
  }
});

function displayBudget(data) {
  const result = $("#budgetResult");

  result.classList.remove("hidden");

  if (data.error) {
    result.innerHTML = `<strong>${escapeHTML(data.error)}</strong>`;
    return;
  }

  const amount = data.total_budget_inr;
  const breakdown = data.breakdown || {};

  result.innerHTML = `
    <span class="eyebrow">YOUR ESTIMATED TRIP COST</span>

    <div class="budget-total">
      ${amount != null
        ? "₹" + Number(amount).toLocaleString("en-IN", {
            maximumFractionDigits: 0
          })
        : "Estimate received"}
    </div>

    <p>
      ${escapeHTML(data.destination || "")}
      · ${escapeHTML(data.duration_days || "")} days
      · ${escapeHTML(data.group_size || "")} travellers
    </p>

    <div class="breakdown">
      ${Object.entries(breakdown).map(([key, value]) => `
        <span>
          <strong>${escapeHTML(key.replaceAll("_", " "))}</strong>
          <br>
          ₹${Number(value).toLocaleString("en-IN", {
            maximumFractionDigits: 0
          })}
        </span>
      `).join("")}
    </div>
  `;

  result.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
}

// UNSPLASH DESTINATION PHOTOS

$("#photoForm").addEventListener("submit", async event => {
  event.preventDefault();

  const form = new FormData(event.currentTarget);
  const destination = form.get("destination").trim();

  const grid = $("#photoResults");
  grid.innerHTML = "<p>Discovering beautiful photographs...</p>";

  try {
    const data = await apiRequest(
      "/search-destination-images?destination=" +
      encodeURIComponent(destination)
    );

    const photos = Array.isArray(data)
      ? data
      : (data.results || data.photos || data.images || []);

    if (!photos.length) {
      grid.innerHTML = "<p>No photographs were returned.</p>";
      return;
    }

    grid.innerHTML = photos.map(photo => {
      const imageURL =
        photo.image_url ||
        photo.urls?.regular ||
        photo.urls?.small ||
        photo.url;

      if (!imageURL) return "";

      const photographer =
        photo.photographer ||
        photo.user?.name ||
        "Unsplash photographer";

      const photographerURL =
        photo.photographer_url ||
        photo.user?.links?.html ||
        "https://unsplash.com";

      const photoURL =
        photo.photo_url ||
        photo.links?.html ||
        "https://unsplash.com";

      return `
        <article class="photo-card">
          <img
            src="${escapeHTML(imageURL)}"
            alt="${escapeHTML(destination)}"
            loading="lazy"
          >

          <div class="photo-credit">
            Photo by
            <a href="${escapeHTML(photographerURL)}"
               target="_blank" rel="noopener">
              ${escapeHTML(photographer)}
            </a>
            ·
            <a href="${escapeHTML(photoURL)}"
               target="_blank" rel="noopener">
              View photo
            </a>
          </div>
        </article>
      `;
    }).join("");

    if (!grid.innerHTML.trim()) {
      grid.innerHTML = "<p>No valid image URLs were returned.</p>";
    }

  } catch (error) {
    grid.innerHTML = "";
    showToast(error.message);
  }
});
