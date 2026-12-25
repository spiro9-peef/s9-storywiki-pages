// Gemini vibecoded
const PLACEHOLDER_PORTRAIT = 
"https://raw.githubusercontent.com/spiro9-peef/s9-storywiki-assets/refs/heads/main/cpa/oc/portraits/placeholder.png";

// Pre-verifies whether an image URL actually exists before rendering it
function resolvePortraitUrl(candidateUrl) {
  return new Promise((resolve) => {
    if (!candidateUrl || candidateUrl.trim() === "") {
      resolve(PLACEHOLDER_PORTRAIT);
      return;
    }

    const tester = new Image();
    tester.onload = () => resolve(candidateUrl);
    tester.onerror = () => resolve(PLACEHOLDER_PORTRAIT);
    tester.src = candidateUrl;
  });
}

async function populateRandomOcButton(container) {
  try {
    // 1. Fetch the auto-generated sitemap
    const sitemapRes = await fetch("/s9-storywiki-pages/sitemap.xml");
    const sitemapText = await sitemapRes.text();
    const parser = new DOMParser();
    const sitemapDoc = parser.parseFromString(sitemapText, "text/xml");

    const urls = Array.from(sitemapDoc.querySelectorAll("url > loc")).map(
      (loc) => loc.textContent
    );

    // 2. Filter strictly for character pages (/oc-XXXX-name/)
    const currentUrl = window.location.href.split("#")[0];
    const ocUrls = urls.filter(
      (url) =>
        url.includes("/oc-") &&
        url !== currentUrl
    );

    if (ocUrls.length === 0) return;

    // 3. Pick a random character page and fetch its HTML
    const targetUrl = ocUrls[Math.floor(Math.random() * ocUrls.length)];
    const pageRes = await fetch(targetUrl);
    const pageHtml = await pageRes.text();
    const pageDoc = parser.parseFromString(pageHtml, "text/html");

    // 4. Pull character name from the header
    const h1 = pageDoc.querySelector(".md-content h1");
    const charTitle = h1
      ? h1.textContent.replace(/¶$/, "").trim()
      : "Random Character";

    // 5. Extract the candidate portrait URL from the page, then pre-verify it
    const portraitImg =
      pageDoc.querySelector('.md-content img[alt="Character Portrait"]') ||
      pageDoc.querySelector(".md-content img");
    const candidateSrc = portraitImg ? portraitImg.getAttribute("src") : "";

    // Wait for the browser to confirm the image actually exists (or fall back to placeholder.png)
    const verifiedImgSrc = await resolvePortraitUrl(candidateSrc);

    // 6. Render as a single pressable HTML button link
    container.innerHTML = `
      <a href="${targetUrl}" class="oc-insert-btn">
        <img src="${verifiedImgSrc}" alt="${charTitle}" class="oc-insert-btn__portrait" />
        <span class="oc-insert-btn__text">
          <span class="oc-insert-btn__badge">Character Dossier</span>
          <span class="oc-insert-btn__title">${charTitle}</span>
        </span>
      </a>
    `;
  } catch (err) {
    console.error("Error loading random character button:", err);
    container.innerHTML = `<a href="/s9-storywiki-pages/celesta-public-archive/" class="oc-insert-btn">Browse Archive</a>`;
  }
}

function initOcButtons() {
  document.querySelectorAll("[data-random-oc-btn]").forEach(populateRandomOcButton);
}

// Works with both standard page loads and Material's instant navigation
if (typeof document$ !== "undefined") {
  document$.subscribe(initOcButtons);
} else {
  document.addEventListener("DOMContentLoaded", initOcButtons);
}
