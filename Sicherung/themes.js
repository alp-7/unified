// ═══ FIBS Unified – Themenwelten ═══
// Data-driven theme rendering using Mediathek data structures

// Unsplash images for theme categories
const THEME_IMAGES = {
  sprachen:  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&h=260&fit=crop',
  mint:      'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=500&h=260&fit=crop',
  gesell:    'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=500&h=260&fit=crop',
  musisch:   'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=500&h=260&fit=crop',
  ethik:     'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=500&h=260&fit=crop',
  sport:     'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=500&h=260&fit=crop',
  ki:        'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=500&h=260&fit=crop',
  lesen:     'https://images.unsplash.com/photo-1474932430478-367dbb6832c1?w=500&h=260&fit=crop',
  dsdz:      'https://images.unsplash.com/photo-1588072432836-e10032774350?w=500&h=260&fit=crop',
  bne:       'https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?w=500&h=260&fit=crop',
  inklusion: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=500&h=260&fit=crop',
  demobild:  'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=500&h=260&fit=crop',
  digbild:   'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&h=260&fit=crop',
  gesundheit:'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=500&h=260&fit=crop',
  vvs:       'https://images.unsplash.com/photo-1555848962-6e79363ec58f?w=500&h=260&fit=crop',
};

function buildThemeCard(id, title, image, type) {
    const url = 'https://fibs.alp.dillingen.de/themenseiten/musik/startseite';
    return `
        <div class="theme-card" onclick="window.open('${url}','_blank')">
            <div class="theme-card-image">
                <img src="${image}" alt="${title}">
            </div>
            <div class="theme-card-content">
                <h4 class="theme-card-title">${title}</h4>
            </div>
        </div>
    `;
}

function buildCarousel(trackId, cards) {
    return `
        <div class="theme-carousel-container">
            <button class="theme-carousel-nav prev" onclick="scrollThemeCarousel('${trackId}', -1)">&#10094;</button>
            <div class="theme-carousel-track" id="${trackId}-track">
                ${cards}
            </div>
            <button class="theme-carousel-nav next" onclick="scrollThemeCarousel('${trackId}', 1)">&#10095;</button>
        </div>
    `;
}

// Initial view: Only "Im Trend" row with 8 cards
function getThemesHTML() {
    const trendCards = [
        buildThemeCard('ki', 'KI im Unterricht', THEME_IMAGES.ki, 'schwerpunkt'),
        buildThemeCard('dsdz', 'Digitale Schule', THEME_IMAGES.dsdz, 'schwerpunkt'),
        buildThemeCard('lesen', 'Leseförderung', THEME_IMAGES.lesen, 'schwerpunkt'),
        buildThemeCard('digbild', 'Digitale Bildung', THEME_IMAGES.digbild, 'fokus'),
        buildThemeCard('bne', 'Nachhaltigkeit', THEME_IMAGES.bne, 'schwerpunkt'),
        buildThemeCard('gesundheit', 'Lehrkräftegesundheit', THEME_IMAGES.gesundheit, 'fokus'),
        buildThemeCard('demobild', 'Politische Bildung', THEME_IMAGES.demobild, 'schwerpunkt'),
        buildThemeCard('vvs', 'Verfassungsviertelstunde', THEME_IMAGES.vvs, 'fokus'),
    ].join('');

    return `
        <div class="themes-section">
            <div class="themes-container">
                <div class="theme-category">
                    <div class="category-header">
                        <h3 class="category-title">Im Trend</h3>
                    </div>
                    ${buildCarousel('trending', trendCards)}
                </div>

                <!-- Alle Themenwelten Button -->
                <div class="show-all-themes">
                    <button class="show-all-btn" onclick="showAllThemes()">Alle Themenwelten entdecken <span class="expand-arrow">&#9660;</span></button>
                </div>
            </div>
        </div>
    `;
}

// Additional categories: Fächer, Schwerpunktprogramm, Fokus-Themen + MINT/Sprachen detail
function getAdditionalThemesHTML() {
    // Fächer
    const faecherCards = THEMEN.map(t =>
        buildThemeCard(t.id, t.name, THEME_IMAGES[t.id] || '', 'fach')
    ).join('');

    // Schwerpunktprogramm
    const schwerpunktCards = SCHWERPUNKTE.map(s =>
        buildThemeCard(s.id, s.label, THEME_IMAGES[s.id] || '', 'schwerpunkt')
    ).join('');

    // Fokus-Themen
    const fokusCards = FOKUS.map(f =>
        buildThemeCard(f.id, f.label, THEME_IMAGES[f.id] || '', 'fokus')
    ).join('');

    // MINT detail
    const mintCards = [
        { title:'Mathematik', img:'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=500&h=260&fit=crop' },
        { title:'Informatik', img:'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500&h=260&fit=crop' },
        { title:'Physik', img:'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=500&h=260&fit=crop' },
        { title:'Chemie', img:'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=500&h=260&fit=crop' },
        { title:'Biologie', img:'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=500&h=260&fit=crop' },
        { title:'Robotik', img:'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=500&h=260&fit=crop' },
    ].map(c => buildThemeCard('mint', c.title, c.img, 'fach')).join('');

    // Sprachen detail
    const sprachenCards = [
        { title:'Deutsch', img:'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500&h=260&fit=crop' },
        { title:'Englisch', img:'https://images.unsplash.com/photo-1543109740-4bdb38fda756?w=500&h=260&fit=crop' },
        { title:'Französisch', img:'https://images.unsplash.com/photo-1549877452-9c387954fbc2?w=500&h=260&fit=crop' },
        { title:'Latein', img:'https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=500&h=260&fit=crop' },
    ].map(c => buildThemeCard('sprachen', c.title, c.img, 'fach')).join('');

    return `
        <div class="theme-category new-category" style="opacity:0;transform:translateY(20px);">
            <div class="category-header">
                <h3 class="category-title">Fächer</h3>
            </div>
            ${buildCarousel('faecher', faecherCards)}
        </div>

        <div class="theme-category new-category" style="opacity:0;transform:translateY(20px);">
            <div class="category-header">
                <h3 class="category-title">Schwerpunktprogramm 2025/26</h3>
            </div>
            ${buildCarousel('schwerpunkt', schwerpunktCards)}
        </div>

        <div class="theme-category new-category" style="opacity:0;transform:translateY(20px);">
            <div class="category-header">
                <h3 class="category-title">Fokus-Themen</h3>
            </div>
            ${buildCarousel('fokus', fokusCards)}
        </div>

        <div class="theme-category new-category" style="opacity:0;transform:translateY(20px);">
            <div class="category-header">
                <h3 class="category-title">MINT & Naturwissenschaften</h3>
            </div>
            ${buildCarousel('mint-detail', mintCards)}
        </div>

        <div class="theme-category new-category" style="opacity:0;transform:translateY(20px);">
            <div class="category-header">
                <h3 class="category-title">Sprachen & Kommunikation</h3>
            </div>
            ${buildCarousel('sprachen-detail', sprachenCards)}
        </div>
    `;
}

// Carousel scroll
function scrollThemeCarousel(trackId, direction) {
    const track = document.getElementById(trackId + '-track');
    if (!track) return;
    const cardWidth = 220 + 20;
    track.scrollBy({ left: direction * cardWidth * 2, behavior: 'smooth' });
}

// Show All Themes with staggered animation
function showAllThemes() {
    const button = document.querySelector('.show-all-btn');
    const themesContainer = document.querySelector('.themes-section .themes-container');
    if (!themesContainer) return;

    button.textContent = 'Lädt weitere Themenwelten...';
    button.disabled = true;

    setTimeout(() => {
        const showAllSection = document.querySelector('.show-all-themes');
        showAllSection.insertAdjacentHTML('beforebegin', getAdditionalThemesHTML());
        showAllSection.innerHTML = '<button class="show-all-btn" onclick="hideAllThemes()">Themenwelten schließen <span class="expand-arrow">&#9650;</span></button>';

        const newCategories = document.querySelectorAll('.new-category');
        newCategories.forEach((cat, i) => {
            setTimeout(() => {
                cat.style.transition = 'all 0.6s ease';
                cat.style.opacity = '1';
                cat.style.transform = 'translateY(0)';
            }, i * 200);
        });

        // Show section close button (same as "Themenwelten schließen")
        if (typeof showSectionClose === 'function') showSectionClose("hideAllThemes()");
    }, 500);
}

// Hide All Themes
function hideAllThemes() {
    const newCategories = document.querySelectorAll('.new-category');
    const showAllSection = document.querySelector('.show-all-themes');

    newCategories.forEach((cat, i) => {
        setTimeout(() => {
            cat.style.transition = 'all 0.4s ease';
            cat.style.opacity = '0';
            cat.style.transform = 'translateY(20px)';
        }, i * 100);
    });

    setTimeout(() => {
        newCategories.forEach(cat => cat.remove());
        showAllSection.innerHTML = '<button class="show-all-btn" onclick="showAllThemes()">Alle Themenwelten entdecken <span class="expand-arrow">&#9660;</span></button>';
        if (typeof hideSectionClose === 'function') hideSectionClose();
    }, newCategories.length * 100 + 400);
}
