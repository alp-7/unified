// ═══ FIBS Unified – Application Logic ═══

// ─── State ───
const appState = {
    contentType: 'none', // none | fortbildungen | alles | medien
    subfilter: '',       // online/praesenz/hybrid for fortbildungen, VIDEO_MP4/APPLICATION_PDF/AUDIO_MPEG/H5P for medien
    searchTerm: '',
    schulart: '',
    thema: '',
    anbieter: '',
    // Mediathek filter state
    mediaFilters: { thema: [], typ: [], schulart: [], lizenz: [] },
    // Pagination state
    fortbildungenExpanded: false,
    medienExpanded: false,
    allesFortExpanded: false,
    allesMediaExpanded: false,
    allesThemesExpanded: false,
};

let bookedCourses = new Set();

// ─── Auth ───
let loginRequired = false; // true = mandatory gate, modal cannot be dismissed

function initAuth() {
    const isLoggedIn = localStorage.getItem('fibs-logged-in') === 'true';
    if (isLoggedIn) {
        showLoggedInUI();
    } else {
        // First visit or cleared storage → force login
        loginRequired = true;
        showLogin();
    }
}

function showLoggedInUI() {
    document.getElementById('meine-kurse-btn').style.display = 'block';
    document.getElementById('profile-container').style.display = 'block';
    document.getElementById('main-content').style.visibility = 'visible';
    document.querySelector('.footer').style.visibility = 'visible';
}

function showLogin() {
    document.getElementById('login-modal').style.display = 'flex';
    document.body.style.overflow = 'hidden';
    // Hide page content behind mandatory login
    if (loginRequired) {
        document.getElementById('main-content').style.visibility = 'hidden';
        document.querySelector('.footer').style.visibility = 'hidden';
    }
}

function closeLogin() {
    // Block dismissal when login is mandatory
    if (loginRequired) return;
    document.getElementById('login-modal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

function handleOverlayClick() {
    closeLogin();
}

function handleLogin(event) {
    event.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    if (username === 'test' && password === 'test') {
        localStorage.setItem('fibs-logged-in', 'true');
        localStorage.setItem('fibs-username', username);
        loginRequired = false; // unlock dismissal
        document.getElementById('login-modal').style.display = 'none';
        document.body.style.overflow = 'auto';
        showLoggedInUI();
    }
}

function requireLogin() {
    if (localStorage.getItem('fibs-logged-in') !== 'true') {
        showLogin();
        return false;
    }
    return true;
}

function toggleProfileMenu() {
    const dd = document.getElementById('profile-dropdown');
    dd.style.display = dd.style.display === 'none' ? 'block' : 'none';
}

function logout() {
    localStorage.removeItem('fibs-logged-in');
    localStorage.removeItem('fibs-username');
    document.getElementById('profile-dropdown').style.display = 'none';
    document.getElementById('meine-kurse-btn').style.display = 'none';
    document.getElementById('profile-container').style.display = 'none';
}

// ─── Navigation ───
function goHome() {
    appState.contentType = 'none';
    appState.subfilter = '';
    appState.searchTerm = '';
    appState.schulart = '';
    appState.thema = '';
    appState.anbieter = '';
    appState.mediaFilters = { thema: [], typ: [], schulart: [], lizenz: [] };
    appState.fortbildungenExpanded = false;
    appState.medienExpanded = false;
    appState.allesFortExpanded = false;
    appState.allesMediaExpanded = false;
    appState.allesThemesExpanded = false;

    document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('search-input').value = '';
    updateSearchClearBtn();
    document.getElementById('filter-section').style.display = 'none';
    document.getElementById('subfilter-section').style.display = 'none';
    document.getElementById('media-filter-area').classList.add('hidden');

    document.getElementById('main-content').style.display = 'block';
    document.querySelector('.footer').style.display = 'block';

    updateSearchPlaceholder();
    showThemenwelten();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ─── Search clear button ───
function updateSearchClearBtn() {
    const input = document.getElementById('search-input');
    const clearBtn = document.getElementById('search-clear');
    if (clearBtn) {
        clearBtn.style.display = input.value.trim() ? 'block' : 'none';
    }
}

function clearSearch() {
    const input = document.getElementById('search-input');
    input.value = '';
    appState.searchTerm = '';
    updateSearchClearBtn();
    if (appState.contentType === 'none') {
        showThemenwelten();
    } else {
        renderResults();
    }
    input.focus();
}

// ─── Themenwelten ───
function showThemenwelten() {
    const container = document.getElementById('results-container');
    const header = document.getElementById('themes-header');
    header.style.display = 'block';
    container.innerHTML = getThemesHTML();
    hideSectionClose();
}

// ─── Content Type Toggle ───
function initToggle() {
    const toggleButtons = document.querySelectorAll('.toggle-btn');
    toggleButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            const wasActive = this.classList.contains('active');
            const selectedType = this.dataset.type;

            if (wasActive) {
                this.classList.remove('active');
                appState.contentType = 'none';
                appState.subfilter = '';
                appState.searchTerm = '';
                document.getElementById('search-input').value = '';
                updateSearchClearBtn();
                document.getElementById('filter-section').style.display = 'none';
                document.getElementById('subfilter-section').style.display = 'none';
                document.getElementById('media-filter-area').classList.add('hidden');
                resetSelectFilters();
                updateSearchPlaceholder();
                showThemenwelten();
            } else {
                toggleButtons.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                appState.contentType = selectedType;
                appState.subfilter = '';
                appState.mediaFilters = { thema: [], typ: [], schulart: [], lizenz: [] };
                appState.fortbildungenExpanded = false;
                appState.medienExpanded = false;
                appState.allesFortExpanded = false;
                appState.allesMediaExpanded = false;
                appState.allesThemesExpanded = false;
                // Sync search term into input field
                if (appState.searchTerm) {
                    document.getElementById('search-input').value = appState.searchTerm;
                    updateSearchClearBtn();
                }
                updateUIForContentType();
                renderResults();
            }
        });
    });
}

function updateSearchPlaceholder() {
    const input = document.getElementById('search-input');
    const placeholders = {
        fortbildungen: 'Fortbildungen durchsuchen...',
        medien: 'Medien und Materialien durchsuchen...',
        alles: 'Fortbildungen und Medien durchsuchen...',
        none: 'Fortbildungen und Medien durchsuchen...',
    };
    input.placeholder = placeholders[appState.contentType] || placeholders.none;
}

function updateUIForContentType() {
    const filterSection = document.getElementById('filter-section');
    const subfilterSection = document.getElementById('subfilter-section');
    const mediaFilterArea = document.getElementById('media-filter-area');
    const themesHeader = document.getElementById('themes-header');
    const anbieterGroup = document.getElementById('anbieter-group');
    const formatGroup = document.getElementById('format-group');

    themesHeader.style.display = 'none';

    if (appState.contentType === 'fortbildungen') {
        filterSection.style.display = 'flex';
        subfilterSection.style.display = 'none';
        mediaFilterArea.classList.add('hidden');
        anbieterGroup.style.display = 'flex';
        formatGroup.style.display = 'flex';
        populateThemaFilter('fortbildungen');
    } else if (appState.contentType === 'medien') {
        filterSection.style.display = 'none';
        subfilterSection.style.display = 'none';
        mediaFilterArea.classList.remove('hidden');
        buildMediaFilterMenus();
        anbieterGroup.style.display = 'none';
        formatGroup.style.display = 'none';
    } else if (appState.contentType === 'alles') {
        filterSection.style.display = 'flex';
        subfilterSection.style.display = 'none';
        mediaFilterArea.classList.add('hidden');
        anbieterGroup.style.display = 'none';
        formatGroup.style.display = 'none';
        populateThemaFilter('alles');
    }
    updateSearchPlaceholder();
}

function setSubfilter(value) {
    if (appState.subfilter === value) {
        appState.subfilter = '';
    } else {
        appState.subfilter = value;
    }
    document.querySelectorAll('.subfilter-pill').forEach(p => {
        p.classList.toggle('active', p.dataset.sub === appState.subfilter);
    });
    renderResults();
}

function populateThemaFilter(mode) {
    const sel = document.getElementById('thema-filter');
    sel.innerHTML = '<option value="">Alle Themen</option>';
    if (mode === 'fortbildungen' || mode === 'alles') {
        SCHWERPUNKTE.forEach(s => {
            sel.innerHTML += `<option value="${s.id}">${s.label}</option>`;
        });
        THEMEN.forEach(t => {
            sel.innerHTML += `<option value="${t.id}">${t.name}</option>`;
        });
    }
}

function resetSelectFilters() {
    appState.schulart = '';
    appState.thema = '';
    appState.anbieter = '';
    const schulartSel = document.getElementById('schulart-filter');
    const themaSel = document.getElementById('thema-filter');
    const anbieterSel = document.getElementById('anbieter-filter');
    const formatSel = document.getElementById('format-filter');
    if (schulartSel) schulartSel.value = '';
    if (themaSel) themaSel.value = '';
    if (anbieterSel) anbieterSel.value = '';
    if (formatSel) formatSel.value = '';
}

// ─── Close Button for courses-section ───
function showSectionClose(onclick) {
    let btn = document.getElementById('section-close-btn');
    if (!btn) {
        btn = document.createElement('button');
        btn.id = 'section-close-btn';
        btn.className = 'section-close-btn';
        btn.setAttribute('aria-label', 'Schließen');
        btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        document.getElementById('courses-section').appendChild(btn);
    }
    btn.style.display = 'flex';
    btn.onclick = new Function(onclick);
}

function hideSectionClose() {
    const btn = document.getElementById('section-close-btn');
    if (btn) btn.style.display = 'none';
}

function dismissResults() {
    const activeBtn = document.querySelector('.toggle-btn.active');
    if (activeBtn) {
        activeBtn.click();
    } else {
        goHome();
    }
}

// ─── Render Results ───
function renderResults() {
    const container = document.getElementById('results-container');
    const themesHeader = document.getElementById('themes-header');
    themesHeader.style.display = 'none';

    if (appState.contentType === 'fortbildungen') {
        container.innerHTML = renderFortbildungen();
    } else if (appState.contentType === 'medien') {
        container.innerHTML = renderMedien();
    } else if (appState.contentType === 'alles') {
        container.innerHTML = renderAlles();
    } else {
        showThemenwelten();
        return;
    }
    showSectionClose("dismissResults()");
}

// ─── Fortbildungen Rendering ───
function getFilteredFortbildungen() {
    return fortbildungenData.filter(f => {
        if (appState.subfilter && f.format !== appState.subfilter) return false;
        if (appState.schulart && !f.schularten.includes(appState.schulart)) return false;
        if (appState.thema) {
            const themaObj = SCHWERPUNKTE.find(s => s.id === appState.thema) || THEMEN.find(t => t.id === appState.thema);
            if (themaObj) {
                if (themaObj.keywords) {
                    if (!f.themen.includes(appState.thema)) return false;
                } else if (themaObj.eafCodes) {
                    if (!f.eafCodes.some(c => themaObj.eafCodes.includes(c))) return false;
                }
            }
        }
        if (appState.anbieter && f.anbieter !== appState.anbieter) return false;
        if (appState.searchTerm) {
            const hay = (f.title + ' ' + f.description).toLowerCase();
            if (!hay.includes(appState.searchTerm)) return false;
        }
        return true;
    });
}

function renderFortbildungen() {
    const filtered = getFilteredFortbildungen();
    if (filtered.length === 0) {
        return '<div class="courses-empty"><h3>Keine Fortbildungen gefunden</h3><p>Versuchen Sie andere Filtereinstellungen oder eine andere Suche.</p></div>';
    }

    const PAGE_SIZE = 20;
    const showAll = appState.fortbildungenExpanded || filtered.length <= PAGE_SIZE;
    const visible = showAll ? filtered : filtered.slice(0, PAGE_SIZE);

    let html = '<div class="courses-list">' + visible.map(f => renderCourseItem(f)).join('') + '</div>';

    if (!showAll) {
        html += `<div class="mehr-btn-container"><button class="mehr-btn" onclick="expandFortbildungen()">mehr <span class="mehr-arrow">&#9660;</span></button></div>`;
    }

    return html;
}

function expandFortbildungen() {
    appState.fortbildungenExpanded = true;
    renderResults();
}

function renderCourseItem(f) {
    const formatLabel = formatNames[f.format] || f.format;
    const isBooked = bookedCourses.has(f.id);

    // All formats start with "Buchen". Online becomes "Zum Kurs →" link after booking.
    const btnText = isBooked ? (f.format === 'online' ? 'Zum Kurs \u2192' : 'Gebucht \u2713') : 'Buchen';

    return `
        <div class="course-item" data-course-id="${f.id}">
            <div class="course-header" onclick="toggleExpand('${f.id}')">
                <div class="course-main-info">
                    <div class="course-title">${f.title}</div>
                    <div class="course-meta-inline">
                        <span class="course-tag">${formatLabel}</span>
                        <span class="course-tag">${f.dateDisplay.split(',')[0]}</span>
                        ${f.anbieter ? `<span class="course-tag">${providerNames[f.anbieter] || f.anbieter}</span>` : ''}
                    </div>
                </div>
                <div class="course-actions">
                    <div class="course-format-badge">
                        <img src="${formatBadges[f.format] || formatBadges.praesenz}" alt="${formatLabel}" class="course-badge-img">
                    </div>
                    <button class="expand-toggle" onclick="event.stopPropagation(); toggleExpand('${f.id}')">
                        Details <span class="expand-icon">&#9660;</span>
                    </button>
                    <button class="book-btn ${isBooked ? 'booked' : ''}" onclick="event.stopPropagation(); bookCourse('${f.id}', '${f.format}')">
                        ${btnText}
                    </button>
                </div>
            </div>
            <div class="course-details">
                <div class="course-description">${f.description}</div>
                <div class="course-dates">${f.dateDisplay}</div>
            </div>
        </div>
    `;
}

function toggleExpand(id) {
    const item = document.querySelector(`[data-course-id="${id}"].course-item`);
    if (item) item.classList.toggle('expanded');
}

function bookCourse(id, format) {
    if (!requireLogin()) return;
    if (bookedCourses.has(id)) return;
    bookedCourses.add(id);
    const btn = document.querySelector(`[data-course-id="${id}"] .book-btn`);
    if (btn) {
        if (format === 'online') {
            // Replace button with a link to the course
            const link = document.createElement('a');
            link.href = 'https://lernplattform.alp.dillingen.de/course/view.php?id=1117';
            link.target = '_blank';
            link.className = 'book-btn booked';
            link.textContent = 'Zum Kurs \u2192';
            link.onclick = function(e) { e.stopPropagation(); };
            btn.replaceWith(link);
        } else {
            btn.textContent = 'Gebucht \u2713';
            btn.classList.add('booked');
        }
    }
}

// ─── Medien Rendering ───
function getFilteredMedia() {
    let items = [...MEDIA];

    // Search
    if (appState.searchTerm) {
        const q = appState.searchTerm;
        items = items.filter(m =>
            m.title.toLowerCase().includes(q) ||
            m.description.toLowerCase().includes(q) ||
            m.keywords.some(k => k.toLowerCase().includes(q))
        );
    }

    // Mediathek filters
    const f = appState.mediaFilters;
    if (f.thema.length) items = items.filter(m => f.thema.some(c => m.eafCode.includes(c)));
    if (f.typ.length) items = items.filter(m => f.typ.includes(m.dataType));
    if (f.schulart.length) items = items.filter(m => f.schulart.some(s => m.schoolTypes.includes(s)));
    if (f.lizenz.length) items = items.filter(m => f.lizenz.includes(m.license.name));

    return items;
}

function renderMedien() {
    const filtered = getFilteredMedia();
    updateMediaResultCount(filtered.length, MEDIA.length);
    if (filtered.length === 0) {
        return '<div class="media-empty-state"><h3>Keine Medien gefunden</h3><p>Passen Sie Suchbegriffe oder Filter an.</p></div>';
    }

    const PAGE_SIZE = 20;
    const showAll = appState.medienExpanded || filtered.length <= PAGE_SIZE;
    const visible = showAll ? filtered : filtered.slice(0, PAGE_SIZE);

    let html = '<div class="media-grid">' + visible.map(m => renderMediaCard(m)).join('') + '</div>';

    if (!showAll) {
        html += `<div class="mehr-btn-container"><button class="mehr-btn" onclick="expandMedien()">mehr <span class="mehr-arrow">&#9660;</span></button></div>`;
    }

    return html;
}

function expandMedien() {
    appState.medienExpanded = true;
    renderResults();
}

function renderMediaCard(m) {
    return `
        <div class="media-card" onclick="openDetail('${m.id}')">
            <div class="card-thumb">
                <img src="${m.thumb}" alt="" loading="lazy" onerror="this.style.display='none'">
                <span class="card-badge">${TYPE_LABELS[m.dataType] || m.dataType}</span>
                ${m.duration ? `<span class="card-duration">${m.duration}</span>` : ''}
            </div>
            <div class="card-body">
                <div class="card-title">${m.title}</div>
                <div class="card-desc">${m.description}</div>
                <div class="card-meta">
                    <span>${m.source}</span>
                    <span class="license-badge">${m.license.name}</span>
                </div>
            </div>
        </div>
    `;
}

// ─── Alles Rendering ───
function getMatchingThemenwelten() {
    // Build full list of all themes with rich search text
    const allThemes = [
        ...SCHWERPUNKTE.map(s => ({
            id: s.id, label: s.label, type: 'schwerpunkt', image: THEME_IMAGES[s.id],
            searchText: [s.label, s.sub || '', ...(s.keywords || [])].join(' ').toLowerCase()
        })),
        ...FOKUS.map(f => ({
            id: f.id, label: f.label, type: 'fokus', image: THEME_IMAGES[f.id],
            searchText: [f.label, ...(f.keywords || [])].join(' ').toLowerCase()
        })),
        ...THEMEN.map(t => {
            // Also include ALLE_FAECHER names that match this theme's eafCodes
            const fachNames = (t.eafCodes || [])
                .map(c => (ALLE_FAECHER.find(f => f.eafCode === c) || {}).name || '')
                .filter(Boolean);
            return {
                id: t.id, label: t.name, type: 'fach', image: THEME_IMAGES[t.id],
                searchText: [t.name, t.sub || '', ...fachNames].join(' ').toLowerCase()
            };
        }),
    ];

    // No search term → return ALL themes
    if (!appState.searchTerm) return allThemes;

    // With search term → filter
    const q = appState.searchTerm;
    return allThemes.filter(t => t.searchText.includes(q));
}

function renderAlles() {
    const fortb = getFilteredFortbildungen();
    const media = getFilteredMedia();
    const themes = getMatchingThemenwelten();

    let html = '';
    const ALLES_PAGE = 5;

    // Themenwelten section
    if (themes.length > 0) {
        const showAllThemes = appState.allesThemesExpanded || themes.length <= ALLES_PAGE;
        const visibleThemes = showAllThemes ? themes : themes.slice(0, ALLES_PAGE);

        html += `<h2 class="alles-section-title">Themenwelten <span class="alles-count">(${themes.length})</span></h2>`;
        html += '<div class="alles-themes-grid">';
        html += visibleThemes.map(t => {
            const url = 'https://fibs.alp.dillingen.de/themenseiten/musik/startseite';
            return `<div class="alles-theme-card" onclick="window.open('${url}','_blank')">
                <img src="${t.image || ''}" alt="${t.label}" class="alles-theme-img">
                <span class="alles-theme-label">${t.label}</span>
            </div>`;
        }).join('');
        html += '</div>';

        if (!showAllThemes) {
            html += `<div class="mehr-btn-container"><button class="mehr-btn" onclick="expandAllesThemes()">mehr <span class="mehr-arrow">&#9660;</span></button></div>`;
        }
    }

    // Fortbildungen section
    if (fortb.length > 0) {
        const showAllFort = appState.allesFortExpanded || fortb.length <= ALLES_PAGE;
        const visibleFort = showAllFort ? fortb : fortb.slice(0, ALLES_PAGE);

        html += `<h2 class="alles-section-title">Fortbildungen <span class="alles-count">(${fortb.length})</span></h2>`;
        html += '<div class="courses-list">' + visibleFort.map(f => renderCourseItem(f)).join('') + '</div>';

        if (!showAllFort) {
            html += `<div class="mehr-btn-container"><button class="mehr-btn" onclick="expandAllesFort()">mehr <span class="mehr-arrow">&#9660;</span></button></div>`;
        }
    }

    // Medien section
    if (media.length > 0) {
        const showAllMedia = appState.allesMediaExpanded || media.length <= ALLES_PAGE;
        const visibleMedia = showAllMedia ? media : media.slice(0, ALLES_PAGE);

        html += `<h2 class="alles-section-title">Materialien & Medien <span class="alles-count">(${media.length})</span></h2>`;
        html += '<div class="media-grid">' + visibleMedia.map(m => renderMediaCard(m)).join('') + '</div>';

        if (!showAllMedia) {
            html += `<div class="mehr-btn-container"><button class="mehr-btn" onclick="expandAllesMedia()">mehr <span class="mehr-arrow">&#9660;</span></button></div>`;
        }
    }

    if (themes.length === 0 && fortb.length === 0 && media.length === 0) {
        html = '<div class="courses-empty"><h3>Keine Ergebnisse gefunden</h3><p>Versuchen Sie andere Filtereinstellungen oder eine andere Suche.</p></div>';
    }

    return html;
}

function expandAllesThemes() {
    appState.allesThemesExpanded = true;
    renderResults();
}

function expandAllesFort() {
    appState.allesFortExpanded = true;
    renderResults();
}

function expandAllesMedia() {
    appState.allesMediaExpanded = true;
    renderResults();
}

// ─── Detail Overlay (Mediathek) ───
function openDetail(id) {
    const m = MEDIA.find(x => x.id === id);
    if (!m) return;
    document.getElementById('detailTitle').textContent = m.title;
    document.getElementById('detailDesc').textContent = m.description;
    const t = TYPE_LABELS[m.dataType] || m.dataType;
    document.getElementById('detailSource').textContent = m.source + ' \u00b7 ' + t + (m.duration ? ' \u00b7 ' + m.duration : '');
    const fachNames = m.eafCode.map(c => ALLE_FAECHER.find(f => f.eafCode === c)?.name || c);
    document.getElementById('detailTags').innerHTML = [
        ...fachNames.map(n => `<span class="detail-tag">${n}</span>`),
        ...m.schoolTypes.map(s => `<span class="detail-tag">${s}</span>`),
        `<span class="detail-tag">${t}</span>`,
        `<span class="detail-tag license">${m.license.name}</span>`,
    ].join('');
    document.getElementById('detailOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeDetail() {
    document.getElementById('detailOverlay').classList.remove('open');
    document.body.style.overflow = '';
}

// ─── Mediathek Filter System ───
function buildMediaFilterMenus() {
    // Thema menu
    const themaMenu = document.getElementById('menu-thema');
    themaMenu.innerHTML = ALLE_FAECHER.map(f => `
        <div class="fmi" data-key="thema" data-value="${f.eafCode}" onclick="toggleMediaFilter('thema','${f.eafCode}')">
            <span class="ck"></span>${f.name}
        </div>
    `).join('');

    // Static menus
    const staticMenus = { typ: STATIC_FILTERS.typ, schulart: STATIC_FILTERS.schulart, lizenz: STATIC_FILTERS.lizenz };
    for (const [key, def] of Object.entries(staticMenus)) {
        const menu = document.getElementById('menu-' + key);
        menu.innerHTML = def.options.map(o => `
            <div class="fmi" data-key="${key}" data-value="${o.value}" onclick="toggleMediaFilter('${key}','${o.value.replace(/'/g, "\\'")}')">
                <span class="ck"></span>${o.label}
            </div>
        `).join('');
    }
}

function toggleMediaMenu(key) {
    const menu = document.getElementById('menu-' + key);
    const wasOpen = menu.classList.contains('open');
    document.querySelectorAll('.filter-menu').forEach(m => m.classList.remove('open'));
    if (!wasOpen) menu.classList.add('open');
}

function toggleMediaFilter(key, value) {
    const arr = appState.mediaFilters[key];
    const idx = arr.indexOf(value);
    if (idx >= 0) arr.splice(idx, 1); else arr.push(value);
    updateMediaFilterUI();
    renderResults();
}

function removeMediaFilter(key, value) {
    appState.mediaFilters[key] = appState.mediaFilters[key].filter(v => v !== value);
    updateMediaFilterUI();
    renderResults();
}

function clearAllMediaFilters() {
    appState.mediaFilters = { thema: [], typ: [], schulart: [], lizenz: [] };
    updateMediaFilterUI();
    renderResults();
}

function updateMediaFilterUI() {
    document.querySelectorAll('.fmi').forEach(item => {
        const key = item.dataset.key;
        const val = item.dataset.value;
        if (!key || !appState.mediaFilters[key]) return;
        const sel = appState.mediaFilters[key].includes(val);
        item.classList.toggle('sel', sel);
        item.querySelector('.ck').textContent = sel ? '\u2713' : '';
    });

    const labels = { thema: 'Themenbereich', typ: 'Medientyp', schulart: 'Schulart', lizenz: 'Lizenz' };
    for (const key of Object.keys(labels)) {
        const btn = document.querySelector(`#fd-${key === 'schulart' ? 'schulart-media' : key} .filter-btn`);
        if (!btn) continue;
        const count = appState.mediaFilters[key].length;
        btn.classList.toggle('has-active', count > 0);
        btn.innerHTML = count > 0
            ? `${labels[key]} <span class="count-badge">${count}</span> <span class="arrow">&#9662;</span>`
            : `${labels[key]} <span class="arrow">&#9662;</span>`;
    }

    const chips = document.getElementById('media-filter-chips');
    const all = [];
    for (const [key, values] of Object.entries(appState.mediaFilters)) {
        for (const v of values) {
            let label = v;
            if (key === 'thema') label = ALLE_FAECHER.find(f => f.eafCode === v)?.name || v;
            else if (key === 'typ') label = TYPE_LABELS[v] || v;
            else if (key === 'schulart' && v === 'Mittel- / Hauptschule') label = 'Mittelschule';
            else if (key === 'schulart' && v === 'Fachoberschule') label = 'FOS/BOS';
            all.push(`<div class="filter-chip">${label}<span class="remove" onclick="removeMediaFilter('${key}','${v.replace(/'/g, "\\'")}')">&#215;</span></div>`);
        }
    }
    if (all.length > 1) all.push(`<button class="clear-all" onclick="clearAllMediaFilters()">Alle entfernen</button>`);
    chips.innerHTML = all.join('');
}

function updateMediaResultCount(filtered, total) {
    const el = document.getElementById('media-result-count');
    if (!el) return;
    const hasFilters = Object.values(appState.mediaFilters).some(a => a.length > 0);
    el.textContent = hasFilters ? `${filtered} von ${total}` : `${filtered} Medien`;
}

// ─── Search ───
function initSearch() {
    const input = document.getElementById('search-input');
    const clearBtn = document.getElementById('search-clear');
    let timer;

    input.addEventListener('input', function () {
        clearTimeout(timer);
        updateSearchClearBtn();
        timer = setTimeout(() => {
            appState.searchTerm = this.value.trim().toLowerCase();
            appState.allesFortExpanded = false;
            appState.allesMediaExpanded = false;
            appState.allesThemesExpanded = false;

            if (appState.searchTerm && appState.contentType === 'none') {
                appState.contentType = 'alles';
                document.querySelectorAll('.toggle-btn').forEach(b => {
                    b.classList.toggle('active', b.dataset.type === 'alles');
                });
                updateUIForContentType();
            }

            if (!appState.searchTerm && appState.contentType === 'none') {
                showThemenwelten();
            } else {
                renderResults();
            }
        }, 200);
    });

    if (clearBtn) {
        clearBtn.addEventListener('click', clearSearch);
    }

    const searchBtn = document.querySelector('.search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', function () {
            clearTimeout(timer);
            appState.searchTerm = input.value.trim().toLowerCase();
            if (appState.searchTerm && appState.contentType === 'none') {
                appState.contentType = 'alles';
                document.querySelectorAll('.toggle-btn').forEach(b => {
                    b.classList.toggle('active', b.dataset.type === 'alles');
                });
                updateUIForContentType();
            }
            renderResults();
        });
    }

    input.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            clearTimeout(timer);
            appState.searchTerm = this.value.trim().toLowerCase();
            if (appState.searchTerm && appState.contentType === 'none') {
                appState.contentType = 'alles';
                document.querySelectorAll('.toggle-btn').forEach(b => {
                    b.classList.toggle('active', b.dataset.type === 'alles');
                });
                updateUIForContentType();
            }
            renderResults();
        }
    });
}

// ─── Select Filter Listeners ───
function initFilterListeners() {
    document.getElementById('schulart-filter').addEventListener('change', function () {
        appState.schulart = this.value;
        renderResults();
    });

    document.getElementById('thema-filter').addEventListener('change', function () {
        appState.thema = this.value;
        renderResults();
    });

    document.getElementById('anbieter-filter').addEventListener('change', function () {
        appState.anbieter = this.value;
        renderResults();
    });

    document.getElementById('format-filter').addEventListener('change', function () {
        appState.subfilter = this.value;
        appState.fortbildungenExpanded = false;
        renderResults();
    });
}

// ─── Close menus on outside click ───
document.addEventListener('click', function (e) {
    if (!e.target.closest('.filter-dropdown')) {
        document.querySelectorAll('.filter-menu').forEach(m => m.classList.remove('open'));
    }
    if (!e.target.closest('.floating-profile-container')) {
        const dd = document.getElementById('profile-dropdown');
        if (dd) dd.style.display = 'none';
    }
});

// ESC key handler
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        closeDetail();
        closeLogin();
    }
});

// ─── Wussten Sie schon? ───
const WUSSTEN_TIPPS = [
    {
        html: 'Kennen Sie schon die <strong>ByLKI</strong>? Ihr persönlicher KI-Assistent für den Schulalltag.<br><a href="https://ki.alp.dillingen.de/chat" target="_blank">Jetzt KI-Chat ausprobieren &rarr;</a>',
        first: true
    },
    {
        html: 'Der <strong>ALP-Online Newsletter</strong> informiert Sie regelmäßig über neue Fortbildungsangebote.<br><a href="https://alp-newsletter.alp.dillingen.de/web/1772130747027.html" target="_blank">Newsletter abonnieren &rarr;</a>'
    },
    {
        html: 'Mit dem <strong>Fortbildungsnavigator</strong> finden Sie Schritt für Schritt die passende Fortbildung.<br><a href="https://fibs.alp.dillingen.de/fortbildungsnavigator" target="_blank">Navigator starten &rarr;</a>'
    },
    {
        html: 'Sie können Fortbildungen nach <strong>Format filtern</strong> – Online, Präsenz oder Hybrid. Nutzen Sie die Filterleiste oben.'
    },
    {
        html: 'In unserer <strong>Mediathek</strong> finden Sie Videos, PDFs und interaktive Materialien für Ihren Unterricht.'
    },
];

let wusstenIndex = 0;
let wusstenTimer = null;
const WUSSTEN_SUPPRESS_MS = 1 * 60 * 1000; // 1 min for testing (change to 10 * 60 * 1000 for production)

function initWussten() {
    scheduleWussten();
}

function scheduleWussten() {
    if (wusstenTimer) clearTimeout(wusstenTimer);

    const dismissed = localStorage.getItem('fibs-wussten-dismissed');
    const elapsed = dismissed ? Date.now() - parseInt(dismissed, 10) : Infinity;

    if (elapsed >= WUSSTEN_SUPPRESS_MS) {
        // Ready to show — short delay so it doesn't pop in immediately
        wusstenTimer = setTimeout(showWussten, 3000);
    } else {
        // Still suppressed — schedule for when the cooldown expires
        wusstenTimer = setTimeout(showWussten, WUSSTEN_SUPPRESS_MS - elapsed);
    }
}

function showWussten() {
    const popup = document.getElementById('wussten-popup');
    const body = document.getElementById('wussten-body');
    if (!popup || !body) return;

    // Pick next tip in rotation
    const seen = parseInt(localStorage.getItem('fibs-wussten-seen') || '0', 10);
    wusstenIndex = seen === 0 ? 0 : seen % WUSSTEN_TIPPS.length;

    body.innerHTML = WUSSTEN_TIPPS[wusstenIndex].html;
    popup.style.display = 'block';
    // Re-trigger animation
    popup.style.animation = 'none';
    popup.offsetHeight;
    popup.style.animation = '';
}

function closeWussten() {
    const popup = document.getElementById('wussten-popup');
    popup.style.display = 'none';

    // Mark dismissed + advance index
    localStorage.setItem('fibs-wussten-dismissed', Date.now().toString());
    const seen = parseInt(localStorage.getItem('fibs-wussten-seen') || '0', 10);
    localStorage.setItem('fibs-wussten-seen', (seen + 1).toString());

    // Schedule next popup after cooldown
    scheduleWussten();
}

// ─── Init ───
document.addEventListener('DOMContentLoaded', function () {
    initAuth();
    initToggle();
    initSearch();
    initFilterListeners();
    showThemenwelten();
    initWussten();
});
