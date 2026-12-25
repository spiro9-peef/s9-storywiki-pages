// Gemini vibecoded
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
        !url.includes("oc-0208-unknown") &&
        url !== currentUrl
    );

    if (ocUrls.length === 0) return;

    // 3. Pick a random character page and fetch its HTML
    const targetUrl = ocUrls[Math.floor(Math.random() * ocUrls.length)];
    const pageRes = await fetch(targetUrl);
    const pageHtml = await pageRes.text();
    const pageDoc = parser.parseFromString(pageHtml, "text/html");

    // 4. Pull "#196 - Aeisha Penelope Riley" from the H1
    const h1 = pageDoc.querySelector(".md-content h1");
    const charTitle = h1
      ? h1.textContent.replace(/¶$/, "").trim()
      : "Random Character";

    // 5. Pull the first image (Character Portrait) from the page
    const img = pageDoc.querySelector(".md-content img");
    const imgSrc = img ? img.getAttribute("src") : "";

    // 6. Render as a single pressable HTML button link
    container.innerHTML = `
      <a href="${targetUrl}" class="oc-insert-btn">
        ${imgSrc ? `<img src="${imgSrc}" alt="${charTitle}" class="oc-insert-btn__portrait" />` : ""}
        <span class="oc-insert-btn__text">
          <span class="oc-insert-btn__badge">Random Archive Entry</span>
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
