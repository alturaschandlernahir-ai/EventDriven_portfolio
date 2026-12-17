// Shared page behavior: mobile navigation, the footer year, and contact form feedback.
document.addEventListener("DOMContentLoaded", function () {
  // Toggle the mobile menu and keep its accessible state in sync.
  const menuButton = document.querySelector(".menu-toggle");
  const menu = document.querySelector(".nav-links");

  if (menuButton && menu) {
    menuButton.addEventListener("click", function () {
      const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isExpanded));
      menuButton.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
      menu.classList.toggle("is-open", !isExpanded);
    });

    // Close the mobile menu after a visitor chooses a destination.
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        menu.classList.remove("is-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation menu");
      }
    });
  }

  // Keep the footer year current without editing each page annually.
  document.querySelectorAll("[data-current-year]").forEach(function (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  });

  // The form is intentionally client-side only; native constraints validate required fields.
  const contactForm = document.querySelector("#contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!contactForm.reportValidity()) {
        return;
      }

      const name = contactForm.elements.name.value.trim();
      window.alert("Thanks, " + name + "! Your form is valid. This static demo does not send messages.");
      contactForm.reset();
    });
  }

  // Update the embedded Google Map when a location option is selected.
  const mapFrame = document.querySelector(".google-map-frame");
  const locationButtons = document.querySelectorAll(".map-location");
  if (mapFrame && locationButtons.length) {
    locationButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        locationButtons.forEach(function (locationButton) {
          locationButton.classList.remove("is-active");
        });
        button.classList.add("is-active");

        const locationName = button.textContent.trim();
        const query = button.dataset.query;
        mapFrame.src = "https://www.google.com/maps?q=" + encodeURIComponent(query) + "&output=embed";
        mapFrame.title = "Google Maps location: " + locationName;
      });
    });
  }

});
