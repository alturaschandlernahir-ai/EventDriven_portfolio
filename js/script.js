// Shared interactions for the portfolio pages.
const themeButtons = document.querySelectorAll(".theme-toggle");
const themeStorageKey = "portfolio-theme";
const systemPrefersLight = window.matchMedia("(prefers-color-scheme: light)");
let currentTheme = systemPrefersLight.matches ? "light" : "dark";

try {
  const savedTheme = localStorage.getItem(themeStorageKey);
  if (savedTheme === "light" || savedTheme === "dark") {
    currentTheme = savedTheme;
  }
} catch (error) {
  console.warn("The saved theme could not be read; using the system preference.", error);
}

function applyTheme(theme, saveChoice) {
  currentTheme = theme;
  document.documentElement.dataset.theme = theme;

  themeButtons.forEach(function (button) {
    const nextTheme = theme === "dark" ? "light" : "dark";
    button.setAttribute("aria-label", "Switch to " + nextTheme + " theme");
    button.setAttribute("aria-pressed", String(theme === "light"));
    const label = button.querySelector(".theme-toggle-label");
    if (label) {
      label.textContent = nextTheme === "light" ? "Light" : "Dark";
    }
    const icon = button.querySelector("[aria-hidden='true']");
    if (icon) {
      icon.textContent = theme === "dark" ? "☼" : "☾";
    }
  });

  if (saveChoice) {
    try {
      localStorage.setItem(themeStorageKey, theme);
    } catch (error) {
      console.warn("The selected theme could not be saved in this browser.", error);
    }
  }
}

applyTheme(currentTheme, false);

document.addEventListener("DOMContentLoaded", function () {
  const rootPrefix = document.body.dataset.siteRoot || "";

  // Keep the hidden name-click route available on the welcome and About pages.
  document.querySelectorAll(".secret-name-trigger").forEach(function (nameElement) {
    function openSecretPage() {
      window.location.href = nameElement.dataset.secretUrl;
    }

    nameElement.addEventListener("click", openSecretPage);
    nameElement.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openSecretPage();
      }
    });
  });

  themeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      applyTheme(currentTheme === "dark" ? "light" : "dark", true);
    });
  });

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

  // Native horizontal scrolling provides touch swipes; buttons and arrows support everyone else.
  document.querySelectorAll("[data-profile-carousel]").forEach(function (carousel) {
    const track = carousel.querySelector("[data-carousel-track]");
    const slides = Array.from(track.querySelectorAll(".profile-carousel-slide"));
    const dots = Array.from(carousel.querySelectorAll("[data-carousel-dot]"));
    const status = carousel.querySelector("[data-carousel-status]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let activeIndex = 0;
    let scrollFrame = 0;

    function setActiveSlide(index) {
      activeIndex = index;
      dots.forEach(function (dot, index) {
        if (index === activeIndex) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
      status.textContent = "Photo " + (activeIndex + 1) + " of " + slides.length;
    }

    function updateActiveSlide() {
      scrollFrame = 0;
      let closestIndex = 0;
      let closestDistance = Infinity;

      slides.forEach(function (slide, index) {
        const distance = Math.abs(slide.offsetLeft - track.scrollLeft);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      });

      setActiveSlide(closestIndex);
    }

    function goToSlide(index) {
      const targetIndex = (index + slides.length) % slides.length;
      track.scrollTo({
        left: slides[targetIndex].offsetLeft,
        behavior: reducedMotion ? "auto" : "smooth"
      });
      setActiveSlide(targetIndex);
    }

    carousel.querySelector("[data-carousel-prev]").addEventListener("click", function () {
      goToSlide(activeIndex - 1);
    });
    carousel.querySelector("[data-carousel-next]").addEventListener("click", function () {
      goToSlide(activeIndex + 1);
    });
    dots.forEach(function (dot, index) {
      dot.addEventListener("click", function () {
        goToSlide(index);
      });
    });
    track.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        goToSlide(activeIndex + (event.key === "ArrowRight" ? 1 : -1));
      }
    });
    track.addEventListener("scroll", function () {
      if (!scrollFrame) {
        scrollFrame = window.requestAnimationFrame(updateActiveSlide);
      }
    });
    window.addEventListener("resize", updateActiveSlide);
    updateActiveSlide();
  });

  // Reuse the visitor's existing project links as live demos and repo links.
  const caseStudyDialog = document.querySelector("#case-study-dialog");
  if (caseStudyDialog) {
    const caseTitle = document.querySelector("#case-study-title");
    const caseTech = document.querySelector("#case-study-tech");
    const caseProblem = document.querySelector("#case-study-problem");
    const caseChallenges = document.querySelector("#case-study-challenges");
    const caseDemo = document.querySelector("#case-study-demo");
    const caseRepo = document.querySelector("#case-study-repo");
    const demoUnavailable = document.querySelector("#case-study-demo-unavailable");

    document.querySelectorAll(".project-card").forEach(function (card) {
      const info = card.querySelector(".project-info");
      const title = card.querySelector(".project-info h2");
      const projectLink = card.querySelector(".project-link");
      if (!info || !title) {
        return;
      }

      const category = card.dataset.category || (
        card.closest("#other-projects-grid") ? "web" :
          title.textContent.trim() === "Practice Page" ? "experiments" : "classwork"
      );
      card.dataset.category = category;

      const trigger = document.createElement("button");
      trigger.className = "case-study-trigger";
      trigger.type = "button";
      trigger.textContent = "View Case Study";
      trigger.setAttribute("aria-label", "View case study for " + title.textContent.trim());
      info.appendChild(trigger);

      trigger.addEventListener("click", function () {
        const projectName = title.textContent.trim();
        const isExternalRepo = projectLink && new URL(projectLink.href).hostname === "github.com";
        const demoUrl = card.dataset.demoUrl || (projectLink && !isExternalRepo ? projectLink.href : "");
        const repoUrl = card.dataset.repoUrl || (
          isExternalRepo
            ? projectLink.href
            : "https://github.com/alturaschandlernahir-ai/Event_Driven_Acticvities"
        );
        // Cards may set data-demo-url, data-repo-url, and data-tech to override these defaults.
        const tech = (card.dataset.tech || "HTML, CSS, JavaScript")
          .split(",")
          .map(function (item) { return item.trim(); })
          .filter(Boolean);

        caseTitle.textContent = projectName;
        caseTech.replaceChildren();
        tech.forEach(function (item) {
          const badge = document.createElement("span");
          badge.className = "tag";
          badge.textContent = item;
          caseTech.appendChild(badge);
        });
        caseProblem.textContent = "Replace this starter copy with the problem or goal behind " + projectName + ".";
        caseChallenges.textContent = "Add the key challenge you faced, what you changed to fix it, and what you learned.";

        if (demoUrl) {
          caseDemo.href = demoUrl;
          caseDemo.hidden = false;
          demoUnavailable.hidden = true;
        } else {
          caseDemo.removeAttribute("href");
          caseDemo.hidden = true;
          demoUnavailable.hidden = false;
        }

        caseRepo.href = repoUrl;
        caseStudyDialog.showModal();
      });
    });

    caseStudyDialog.querySelector(".dialog-close").addEventListener("click", function () {
      caseStudyDialog.close();
    });
    caseStudyDialog.addEventListener("click", function (event) {
      if (event.target === caseStudyDialog) {
        caseStudyDialog.close();
      }
    });
    caseStudyDialog.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        caseStudyDialog.close();
      }
    });
  }

  // Filter activity and independent project cards without changing their source links.
  const filterButtons = document.querySelectorAll(".project-filter");
  if (filterButtons.length) {
    const projectCards = Array.from(document.querySelectorAll(".project-card"));
    const otherProjectsSection = document.querySelector("#other-projects-section");
    const portfolioNote = document.querySelector(".portfolio-note");
    const pendingHides = new WeakMap();

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        const selectedFilter = button.dataset.filter;

        filterButtons.forEach(function (filterButton) {
          const isSelected = filterButton === button;
          filterButton.classList.toggle("is-active", isSelected);
          filterButton.setAttribute("aria-pressed", String(isSelected));
        });

        projectCards.forEach(function (card) {
          const shouldShow = selectedFilter === "all" || card.dataset.category === selectedFilter;
          const pendingTimer = pendingHides.get(card);
          if (pendingTimer) {
            window.clearTimeout(pendingTimer);
          }

          if (shouldShow) {
            card.hidden = false;
            window.requestAnimationFrame(function () {
              card.classList.remove("filter-hidden");
            });
          } else {
            card.classList.add("filter-hidden");
            pendingHides.set(card, window.setTimeout(function () {
              card.hidden = true;
            }, 220));
          }
        });

        if (otherProjectsSection) {
          const hasVisibleExternalCard = projectCards.some(function (card) {
            return card.closest("#other-projects-grid") && (selectedFilter === "all" || card.dataset.category === selectedFilter);
          });
          otherProjectsSection.hidden = !hasVisibleExternalCard;
        }
        if (portfolioNote) {
          portfolioNote.hidden = selectedFilter !== "all" && selectedFilter !== "classwork";
        }
      });
    });
  }

  // Fetch a few public repositories and provide a friendly fallback when unavailable.
  const githubRepoList = document.querySelector("#github-repos");
  if (githubRepoList) {
    const githubStatus = document.querySelector("#github-status");
    // This matches the GitHub username already shown on the Contact page.
    const githubUsername = "alturaschandlernahir-ai";
    const githubUrl = "https://api.github.com/users/" + encodeURIComponent(githubUsername) + "/repos?sort=updated&per_page=4";

    fetch(githubUrl, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("GitHub returned status " + response.status);
        }
        return response.json();
      })
      .then(function (repositories) {
        githubRepoList.replaceChildren();
        if (!Array.isArray(repositories) || repositories.length === 0) {
          githubStatus.textContent = "No public repositories were found yet.";
          return;
        }

        repositories.slice(0, 4).forEach(function (repository) {
          const card = document.createElement("article");
          card.className = "github-repo-card";

          const title = document.createElement("h3");
          const link = document.createElement("a");
          link.href = repository.html_url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = repository.name;
          title.appendChild(link);
          card.appendChild(title);

          const description = document.createElement("p");
          description.textContent = repository.description || "No description added yet.";
          card.appendChild(description);

          const language = document.createElement("span");
          language.className = "repo-language";
          language.textContent = repository.language || "Language not listed";
          card.appendChild(language);
          githubRepoList.appendChild(card);
        });
        githubStatus.textContent = "Four recently updated public repositories.";
      })
      .catch(function (error) {
        console.warn("The GitHub repository list could not be loaded.", error);
        githubStatus.textContent = "Repository list is unavailable right now. Visit the GitHub profile to browse projects.";
        const profileLink = document.createElement("a");
        profileLink.href = "https://github.com/" + githubUsername;
        profileLink.target = "_blank";
        profileLink.rel = "noopener noreferrer";
        profileLink.textContent = "Open GitHub profile";
        githubStatus.append(" ", profileLink);
      });
  }

  // Submit the contact form through Formspree after native and email validation.
  const contactForm = document.querySelector("#contact-form");
  if (contactForm) {
    const feedback = document.querySelector("#form-feedback");
    const submitButton = contactForm.querySelector("[name='submitButton']");
    const originalButtonText = submitButton.textContent.trim();

    contactForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      feedback.textContent = "";
      feedback.className = "form-feedback";

      if (!contactForm.reportValidity()) {
        return;
      }

      const emailInput = contactForm.elements.email;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
        emailInput.setCustomValidity("Enter a valid email address.");
        emailInput.reportValidity();
        emailInput.addEventListener("input", function clearEmailError() {
          emailInput.setCustomValidity("");
          emailInput.removeEventListener("input", clearEmailError);
        });
        return;
      }

      if (contactForm.action.includes("YOUR_FORM_ID")) {
        feedback.textContent = "Add your Formspree form ID to the form action before sending.";
        feedback.classList.add("is-error");
        return;
      }

      submitButton.disabled = true;
      submitButton.setAttribute("aria-busy", "true");
      submitButton.textContent = "Sending...";
      feedback.textContent = "Sending your message securely...";

      try {
        const response = await fetch(contactForm.action, {
          method: "POST",
          body: new FormData(contactForm),
          headers: { Accept: "application/json" }
        });

        if (!response.ok) {
          throw new Error("The contact service returned status " + response.status);
        }

        contactForm.reset();
        feedback.textContent = "Thanks! Your message has been sent.";
        feedback.classList.add("is-success");
      } catch (error) {
        console.warn("The contact form could not be submitted.", error);
        feedback.textContent = "Sorry, your message could not be sent. Please try again or email me directly.";
        feedback.classList.add("is-error");
      } finally {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
        submitButton.textContent = originalButtonText;
      }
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

  // Keyboard-friendly command palette for navigating pages and toggling the theme.
  const commandDialog = document.querySelector("#command-dialog");
  if (commandDialog) {
    const commandInput = document.querySelector("#command-search");
    const commandResults = document.querySelector("#command-results");
    const commandHint = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
    let activeCommands = [];
    let selectedCommandIndex = 0;

    document.querySelectorAll(".command-trigger kbd").forEach(function (keyHint) {
      keyHint.textContent = commandHint;
    });

    const commands = [
      { title: "Home", detail: "Welcome page", keywords: "home welcome", run: function () { window.location.href = rootPrefix + "index.html#home"; } },
      { title: "About", detail: "Profile and background", keywords: "about profile", run: function () { window.location.href = rootPrefix + "pages/home.html#about"; } },
      { title: "Projects", detail: "Browse the portfolio", keywords: "projects portfolio work", run: function () { window.location.href = rootPrefix + "pages/portfolio.html#projects"; } },
      { title: "Contact", detail: "Send a message", keywords: "contact email message", run: function () { window.location.href = rootPrefix + "pages/contact.html#contact"; } },
      { title: "Toggle Dark / Light Mode", detail: "Switch the page appearance", keywords: "theme dark light appearance", run: function () { applyTheme(currentTheme === "dark" ? "light" : "dark", true); } },
      { title: "Open Secret Page", detail: "A quiet little detour", keywords: "secret hidden bunker", run: function () { window.location.href = rootPrefix + "secret.html"; } }
    ];

    function chooseCommand(index) {
      const command = activeCommands[index];
      if (!command) {
        return;
      }
      commandDialog.close();
      command.run();
    }

    function selectCommand(index) {
      if (activeCommands.length === 0) {
        selectedCommandIndex = 0;
        return;
      }
      selectedCommandIndex = (index + activeCommands.length) % activeCommands.length;
      commandResults.querySelectorAll("[role='option']").forEach(function (option, optionIndex) {
        const isSelected = optionIndex === selectedCommandIndex;
        option.setAttribute("aria-selected", String(isSelected));
        option.classList.toggle("is-selected", isSelected);
        if (isSelected) {
          option.scrollIntoView({ block: "nearest" });
        }
      });
    }

    function renderCommands(searchTerm) {
      const query = searchTerm.trim().toLowerCase();
      activeCommands = commands.filter(function (command) {
        return (command.title + " " + command.detail + " " + command.keywords).toLowerCase().includes(query);
      });
      selectedCommandIndex = 0;
      commandResults.replaceChildren();

      if (activeCommands.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.className = "command-empty";
        emptyMessage.setAttribute("role", "presentation");
        emptyMessage.textContent = "No matching pages or commands.";
        commandResults.appendChild(emptyMessage);
        return;
      }

      activeCommands.forEach(function (command, index) {
        const item = document.createElement("li");
        item.setAttribute("role", "presentation");
        const option = document.createElement("button");
        option.type = "button";
        option.className = "command-option";
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", String(index === selectedCommandIndex));
        option.classList.toggle("is-selected", index === selectedCommandIndex);

        const title = document.createElement("span");
        title.textContent = command.title;
        const detail = document.createElement("small");
        detail.textContent = command.detail;
        option.append(title, detail);
        option.addEventListener("click", function () {
          chooseCommand(index);
        });
        item.appendChild(option);
        commandResults.appendChild(item);
      });
    }

    function openCommandPalette() {
      renderCommands("");
      commandDialog.showModal();
      commandInput.value = "";
      commandInput.focus();
    }

    document.querySelectorAll(".command-trigger").forEach(function (trigger) {
      trigger.addEventListener("click", openCommandPalette);
    });

    commandInput.addEventListener("input", function () {
      renderCommands(commandInput.value);
    });
    commandInput.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        selectCommand(selectedCommandIndex + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        selectCommand(selectedCommandIndex - 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        chooseCommand(selectedCommandIndex);
      }
    });
    commandDialog.addEventListener("click", function (event) {
      if (event.target === commandDialog) {
        commandDialog.close();
      }
    });
    commandDialog.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        commandDialog.close();
      }
    });

    document.addEventListener("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (commandDialog.open) {
          commandDialog.close();
        } else {
          openCommandPalette();
        }
      }
    });
  }

  // Reveal sections as they enter the viewport, unless reduced motion is requested.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealTargets = document.querySelectorAll(
      ".welcome-hero, .page-intro, .profile-panel, .content-section, .contact-grid, .project-card, .portfolio-note, .github-section"
    );
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

    revealTargets.forEach(function (target) {
      target.classList.add("reveal-on-scroll");
      revealObserver.observe(target);
    });
  }
});
