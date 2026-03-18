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
