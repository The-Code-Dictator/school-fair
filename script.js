function myFunction(button) {
  button.nextElementSibling.classList.toggle("show");
}

const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("open")) {
      navMenu.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
      navToggle.focus();
    }
  });
}

// Close the dropdown menu if the user clicks outside of it
window.onclick = function(event) {
  if (!event.target.matches('.dropbtn')) {
    var dropdowns = document.getElementsByClassName("dropdown-content");
    var i;
    for (i = 0; i < dropdowns.length; i++) {
      var openDropdown = dropdowns[i];
      if (openDropdown.classList.contains('show')) {
        openDropdown.classList.remove('show');
      }
    }
  }
}
let slideIndex = 1;
showSlides(slideIndex);

// Next/previous controls
function plusSlides(n) {
  showSlides(slideIndex += n);
}

// Thumbnail image controls
function currentSlide(n) {
  showSlides(slideIndex = n);
}

function showSlides(n) {
  let i;
  let slides = document.getElementsByClassName("mySlides");
  let dots = document.getElementsByClassName("dot");
  if (n > slides.length) { slideIndex = 1; }
  if (n < 1) { slideIndex = slides.length; }
  for (i = 0; i < slides.length; i++) {
    slides[i].style.display = "none";
  }
  for (i = 0; i < dots.length; i++) {
    dots[i].classList.remove("active");
  }
  if (!slides.length) {
    return;
  }
  slides[slideIndex - 1].style.display = "block";
  dots[slideIndex - 1].classList.add("active");
}

document.querySelectorAll(".favorite-button").forEach((button) => {
  button.addEventListener("click", () => {
    const isFavorite = button.getAttribute("aria-pressed") !== "true";
    const propertyName = button.getAttribute("aria-label").replace(/^Add |^Remove /, "").replace(/ (?:to|from) favorites$/, "");
    button.setAttribute("aria-pressed", String(isFavorite));
    button.setAttribute("aria-label", `${isFavorite ? "Remove" : "Add"} ${propertyName} ${isFavorite ? "from" : "to"} favorites`);
    button.classList.toggle("is-favorite", isFavorite);
  });
});

document.querySelectorAll(".details-button").forEach((button) => {
  button.addEventListener("click", () => {
    const details = button.nextElementSibling;
    const isExpanded = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(isExpanded));
    button.firstChild.textContent = isExpanded ? "Hide Details " : "View Details ";
    details.hidden = !isExpanded;
  });
});

const readMoreButton = document.querySelector(".read-more-button");

if (readMoreButton) {
  const aboutMore = document.getElementById("about-more");

  readMoreButton.addEventListener("click", () => {
    const isExpanded = readMoreButton.getAttribute("aria-expanded") !== "true";
    readMoreButton.setAttribute("aria-expanded", String(isExpanded));
    readMoreButton.firstChild.textContent = isExpanded ? "Read Less " : "Read More ";
    aboutMore.hidden = !isExpanded;
  });
}

const slideshowContainer = document.querySelector(".slideshow-container");

if (slideshowContainer && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let slideTimer;

  const startAutoAdvance = () => {
    if (!slideTimer) {
      slideTimer = window.setInterval(() => plusSlides(1), 5000);
    }
  };

  const stopAutoAdvance = () => {
    window.clearInterval(slideTimer);
    slideTimer = undefined;
  };

  slideshowContainer.addEventListener("mouseenter", stopAutoAdvance);
  slideshowContainer.addEventListener("mouseleave", () => {
    if (!slideshowContainer.contains(document.activeElement)) {
      startAutoAdvance();
    }
  });
  slideshowContainer.addEventListener("focusin", stopAutoAdvance);
  slideshowContainer.addEventListener("focusout", () => {
    window.setTimeout(() => {
      if (!slideshowContainer.contains(document.activeElement)) {
        startAutoAdvance();
      }
    }, 0);
  });

  startAutoAdvance();
}