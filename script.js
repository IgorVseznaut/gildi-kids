// --- ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ---
let vh = window.innerHeight;
let isMobile = window.innerWidth <= 768;
let targetScrollY = 0;
let smoothScrollY = 0;
let frameCount = 0;

let parallaxItems = [];
let floatyItems = [];
let heroParallax = { hero: null, heroTop: 0, heroHeight: 0, imgs: [], contents: [] };
let productParallaxItems = [];
let revealObserver = null;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener("DOMContentLoaded", function() {
    const cookieBanner = document.getElementById("cookie-banner");
    const acceptBtn = document.getElementById("accept-cookie");

    if (!localStorage.getItem("cookieConsent")) {
        setTimeout(() => { cookieBanner.classList.add("show"); }, 1500);
    }

    acceptBtn.addEventListener("click", function() {
        localStorage.setItem("cookieConsent", "true");
        cookieBanner.classList.remove("show");
    });

    createBalloons();
    initReveal();

    targetScrollY = window.scrollY || document.documentElement.scrollTop;
    smoothScrollY = targetScrollY;

    measure();
    initTilt();

    if (!reducedMotion) {
        requestAnimationFrame(rafLoop);
    } else {
        document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
    }

    window.addEventListener('load', () => {
        measure();
        updateScrollUI(targetScrollY);
        revealVisibleNow();
    });
});

// --- ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК ---
function showPage(pageId, element) {
    const pages = document.querySelectorAll('.page-section');
    pages.forEach(page => page.style.display = 'none');

    const selectedPage = document.getElementById('page-' + pageId);
    if (selectedPage) selectedPage.style.display = 'block';

    const navLinks = document.querySelectorAll('nav a');
    navLinks.forEach(link => link.classList.remove('active'));

    if (element && element.tagName === 'A' && element.closest('nav')) {
        element.classList.add('active');
    } else {
        const homeLink = document.querySelector('nav a');
        if (homeLink) homeLink.classList.add('active');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });

    requestAnimationFrame(() => {
        measure();
        targetScrollY = 0;
        smoothScrollY = 0;
        updateScrollUI(0);
        revealVisibleNow();
    });
}

// --- КЛИК ПО КАРТОЧКАМ РАЗДЕЛОВ ---
function handleCategory(type) {
    if (type === 'docs') {
        document.querySelector('.main-footer').scrollIntoView({behavior: 'smooth'});
    } else if (type === 'delivery') {
        alert('Доставка по всей России! Отправляем СДЭК, Почтой России и другими удобными службами. Сроки и стоимость уточняйте в MAX или по телефону.');
    } else {
        document.querySelector('.products').scrollIntoView({behavior: 'smooth'});
    }
}

// --- СЛАЙДЕР ---
let slideIndex = 0;
const slides = document.querySelectorAll('.slide');

function showSlides(n) {
    if (slides.length === 0) return;
    if (n >= slides.length) slideIndex = 0;
    if (n < 0) slideIndex = slides.length - 1;

    slides.forEach(slide => slide.classList.remove('active'));
    slides[slideIndex].classList.add('active');
}

function moveSlide(n) { showSlides(slideIndex += n); }

let slideInterval = setInterval(() => { moveSlide(1); }, 5000);
const sliderContainer = document.querySelector('.slider-container');
if (sliderContainer) {
    sliderContainer.addEventListener('mouseenter', () => clearInterval(slideInterval));
    sliderContainer.addEventListener('mouseleave', () => { slideInterval = setInterval(() => { moveSlide(1); }, 5000); });
}
showSlides(slideIndex);

// --- ВОЗДУШНЫЕ ШАРИКИ (адаптив: на мобильных меньше и легче) ---
function createBalloons() {
    const palettes = [
        { main: '#ff9ec4', light: '#ffe4f0', dark: '#c94f82', glow: 'rgba(255, 110, 175, 0.72)' },
        { main: '#7de8d0', light: '#e3fff9', dark: '#2e9b87', glow: 'rgba(85, 240, 205, 0.68)' },
        { main: '#8fd3ff', light: '#e6f6ff', dark: '#3988c7', glow: 'rgba(100, 195, 255, 0.75)' },
        { main: '#cbb2ff', light: '#f3ecff', dark: '#7c58c9', glow: 'rgba(185, 140, 255, 0.72)' },
        { main: '#ffd98a', light: '#fff8e3', dark: '#d89b3c', glow: 'rgba(255, 210, 110, 0.72)' },
        { main: '#ffb199', light: '#fff0eb', dark: '#cc6a51', glow: 'rgba(255, 145, 115, 0.70)' }
    ];

    const mobileNow = window.innerWidth <= 768;

    document.querySelectorAll('.slide').forEach(slide => {
        if (slide.querySelector('.balloons-layer')) return;
        const layer = document.createElement('div');
        layer.className = 'balloons-layer';
        const rect = slide.getBoundingClientRect();
        const width = rect.width || window.innerWidth || 1200;
        const height = rect.height || 520;

        // На мобильных меньше шариков, чтобы не тормозило
        const count = mobileNow ? 4 : 6;
        const sizeFactor = mobileNow ? 0.82 : 1;
        const shuffledPalettes = [...palettes].sort(() => Math.random() - 0.5);

        for (let i = 0; i < count; i++) {
            const wrap = document.createElement('div');
            wrap.className = 'balloon-wrap';
            const palette = shuffledPalettes[i % shuffledPalettes.length];
            const isFar = i % 2 === 0;
            const baseSize = Math.round((isFar ? Math.floor(Math.random() * 24) + 38 : Math.floor(Math.random() * 34) + 64) * sizeFactor);
            wrap.style.width = baseSize + 'px';
            wrap.style.height = Math.round(baseSize * 1.16) + 'px';
            wrap.style.opacity = isFar ? '0.78' : '0.96';
            if (isFar) wrap.style.filter = mobileNow ? 'blur(0.3px)' : 'blur(0.5px)';

            const startX = Math.random() * (width + 80) - 80;
            const startY = Math.random() * (height * 0.72) + 20;
            const travelX = (Math.random() > 0.5 ? 1 : -1) * (width * (0.55 + Math.random() * 0.55));
            const travelY = -(40 + Math.random() * 110);

            const x0 = startX, y0 = startY;
            const x1 = startX + travelX * 0.25 + (Math.random() * 90 - 45);
            const y1 = startY + travelY * 0.35 + (Math.random() * 50 - 25);
            const x2 = startX + travelX * 0.55 + (Math.random() * 120 - 60);
            const y2 = startY + travelY * 0.65 + (Math.random() * 70 - 35);
            const x3 = startX + travelX * 0.82 + (Math.random() * 100 - 50);
            const y3 = startY + travelY * 0.85 + (Math.random() * 60 - 30);

            wrap.style.setProperty('--x0', x0.toFixed(1) + 'px');
            wrap.style.setProperty('--y0', y0.toFixed(1) + 'px');
            wrap.style.setProperty('--x1', x1.toFixed(1) + 'px');
            wrap.style.setProperty('--y1', y1.toFixed(1) + 'px');
            wrap.style.setProperty('--x2', x2.toFixed(1) + 'px');
            wrap.style.setProperty('--y2', y2.toFixed(1) + 'px');
            wrap.style.setProperty('--x3', x3.toFixed(1) + 'px');
            wrap.style.setProperty('--y3', y3.toFixed(1) + 'px');

            wrap.style.setProperty('--r0', (Math.random() * 14 - 7).toFixed(1) + 'deg');
            wrap.style.setProperty('--r1', (Math.random() * 18 - 9).toFixed(1) + 'deg');
            wrap.style.setProperty('--r2', (Math.random() * 18 - 9).toFixed(1) + 'deg');
            wrap.style.setProperty('--r3', (Math.random() * 16 - 8).toFixed(1) + 'deg');

            const baseScale = isFar ? 0.92 : 1.02;
            wrap.style.setProperty('--s0', baseScale.toFixed(2));
            wrap.style.setProperty('--s1', (baseScale + 0.05).toFixed(2));
            wrap.style.setProperty('--s2', (baseScale - 0.04).toFixed(2));
            wrap.style.setProperty('--s3', (baseScale + 0.03).toFixed(2));

            const dur = 21 + Math.random() * 16;
            wrap.style.setProperty('--dur', dur.toFixed(2) + 's');
            wrap.style.animationDelay = (-Math.random() * dur).toFixed(2) + 's';

            const shadow = document.createElement('div');
            shadow.className = 'balloon-shadow';

            const balloon = document.createElement('div');
            balloon.className = 'balloon';
            balloon.style.setProperty('--b-main', palette.main);
            balloon.style.setProperty('--b-light', palette.light);
            balloon.style.setProperty('--b-dark', palette.dark);
            balloon.style.setProperty('--b-glow', palette.glow);

            const neonDur = (3 + Math.random() * 2.5) * 1.3;
            balloon.style.setProperty('--neon-dur', neonDur.toFixed(2) + 's');
            balloon.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';

            const knot = document.createElement('div');
            knot.className = 'balloon-knot';
            const string = document.createElement('div');
            string.className = 'balloon-string';
            string.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';
            string.style.animationDuration = (3.6 * 1.3).toFixed(2) + 's';

            balloon.appendChild(knot);
            balloon.appendChild(string);
            wrap.appendChild(shadow);
            wrap.appendChild(balloon);
            layer.appendChild(wrap);
        }
        slide.insertBefore(layer, slide.firstChild);
    });
}

// --- SCROLL REVEAL (ОБРАТИМЫЙ) ---
function showReveal(el) {
    if (el.classList.contains('is-visible')) return;
    el.classList.remove('no-reveal-transition');
    void el.offsetWidth;
    el.classList.add('is-visible');
}

function hideReveal(el) {
    if (!el.classList.contains('is-visible')) return;
    el.classList.add('no-reveal-transition');
    el.classList.remove('is-visible');
    void el.offsetWidth;
}

function initReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
        elements.forEach(el => el.classList.add('is-visible'));
        return;
    }

    revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const el = entry.target;
            if (entry.isIntersecting) {
                showReveal(el);
            } else {
                hideReveal(el);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -10px 0px'
    });

    elements.forEach(el => revealObserver.observe(el));
}

function revealVisibleNow() {
    if (reducedMotion) {
        document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
        return;
    }

    const currentVh = window.innerHeight || document.documentElement.clientHeight;
    document.querySelectorAll('.reveal').forEach(el => {
        const rect = el.getBoundingClientRect();
        const inView = rect.top < currentVh - 10 && rect.bottom > 0;

        if (inView) {
            showReveal(el);
        } else if (rect.bottom <= 0 || rect.top >= currentVh) {
            hideReveal(el);
        }
    });
}

// --- ИЗМЕРЕНИЕ ПОЗИЦИЙ ДЛЯ ПАРАЛЛАКСА ---
function measure() {
    vh = window.innerHeight || document.documentElement.clientHeight;
    isMobile = window.innerWidth <= 768;

    parallaxItems = Array.from(document.querySelectorAll('[data-speed]')).map(el => {
        const section = el.closest('section') || el.parentElement;
        const rect = section.getBoundingClientRect();
        return {
            el,
            speed: parseFloat(el.dataset.speed) || 0.1,
            sectionTop: rect.top + window.scrollY,
            sectionHeight: rect.height
        };
    });

    floatyItems = Array.from(document.querySelectorAll('.floaty')).map(el => {
        const section = el.closest('section') || el.parentElement;
        const rect = section.getBoundingClientRect();
        return {
            el,
            sectionTop: rect.top + window.scrollY,
            sectionHeight: rect.height
        };
    });

    const hero = document.querySelector('.hero-slider');
    if (hero) {
        const rect = hero.getBoundingClientRect();
        heroParallax = {
            hero,
            heroTop: rect.top + window.scrollY,
            heroHeight: rect.height,
            imgs: Array.from(hero.querySelectorAll('.slide img')),
            contents: Array.from(hero.querySelectorAll('.slide-content'))
        };
    } else {
        heroParallax = { hero: null, heroTop: 0, heroHeight: 0, imgs: [], contents: [] };
    }

    productParallaxItems = Array.from(document.querySelectorAll('.product-card img')).map(img => {
        const rect = img.getBoundingClientRect();
        return { img, top: rect.top + window.scrollY, height: rect.height };
    });
}

window.addEventListener('resize', () => {
    vh = window.innerHeight || document.documentElement.clientHeight;
    isMobile = window.innerWidth <= 768;
    measure();
});

// --- ПЛАВНЫЙ ПАРАЛЛАКС (на мобильных слабее) ---
function updateParallax(sy) {
    if (reducedMotion) return;

    const centerViewport = sy + vh / 2;
    const mobileFactor = isMobile ? 0.45 : 1;

    parallaxItems.forEach(item => {
        const centerSection = item.sectionTop + item.sectionHeight / 2;
        const diff = centerSection - centerViewport;
        const offset = diff * item.speed * 1.8 * mobileFactor;
        const rotate = diff * item.speed * 0.1 * mobileFactor;
        item.el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) rotate(${rotate.toFixed(2)}deg)`;
    });

    // На мобильных парящие звёздочки не двигаем скроллом — меньше дёрганья
    if (!isMobile) {
        floatyItems.forEach(item => {
            const centerSection = item.sectionTop + item.sectionHeight / 2;
            const diff = centerSection - centerViewport;
            const shift = Math.max(-55, Math.min(55, diff * 0.12));
            item.el.style.translate = `0 ${shift.toFixed(1)}px`;
        });
    }

    if (heroParallax.hero) {
        const heroCenter = heroParallax.heroTop + heroParallax.heroHeight / 2;
        const diff = heroCenter - centerViewport;
        const imgOffset = diff * (isMobile ? 0.07 : 0.16);
        const contentOffset = diff * (isMobile ? 0 : 0.08);

        heroParallax.imgs.forEach(img => {
            img.style.transform = `translate3d(0, ${imgOffset.toFixed(1)}px, 0)`;
        });
        if (!isMobile) {
            heroParallax.contents.forEach(c => {
                c.style.transform = `translate3d(0, ${contentOffset.toFixed(1)}px, 0)`;
            });
        }
    }

    if (!isMobile) {
        productParallaxItems.forEach(item => {
            const centerImg = item.top + item.height / 2;
            const diff = centerImg - centerViewport;
            if (Math.abs(diff) < vh + 300) {
                const offset = Math.max(-12, Math.min(12, diff * 0.04));
                item.img.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
            } else {
                item.img.style.transform = '';
            }
        });
    }
}

// --- ПРОГРЕСС, ШАПКА, ПЛАВАЮЩАЯ КНОПКА ---
const progressBar = document.getElementById('scroll-progress-bar');
const siteHeader = document.getElementById('siteHeader');
const floatingCta = document.getElementById('floatingCta');

function updateProgress(scrollTop) {
    if (!progressBar) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = Math.min(100, Math.max(0, progress)) + '%';
}

function updateScrollUI(scrollTop) {
    if (siteHeader) siteHeader.classList.toggle('scrolled', scrollTop > 40);
    if (floatingCta) floatingCta.classList.toggle('visible', scrollTop > 420);
}

// --- ГЛАВНЫЙ ЦИКЛ С ПЛАВНОЙ ИНТЕРПОЛЯЦИЕЙ ---
function rafLoop() {
    targetScrollY = window.scrollY || document.documentElement.scrollTop;

    const diffScroll = targetScrollY - smoothScrollY;
    const absDiff = Math.abs(diffScroll);

    let factor = 0.16;
    if (absDiff > vh * 1.5) factor = 0.28;
    else if (absDiff > vh * 0.6) factor = 0.22;

    smoothScrollY += diffScroll * factor;
    if (Math.abs(targetScrollY - smoothScrollY) < 0.2) {
        smoothScrollY = targetScrollY;
    }

    updateProgress(targetScrollY);
    updateScrollUI(targetScrollY);
    updateParallax(smoothScrollY);

    if (frameCount % (isMobile ? 16 : 10) === 0) revealVisibleNow();
    frameCount++;

    requestAnimationFrame(rafLoop);
}

// --- 3D TILT ДЛЯ КАРТОЧЕК ТОВАРОВ ---
function initTilt() {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;

    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            const rotateY = x * 10;
            const rotateX = -y * 8;
            card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-5px)`;
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
}

// --- ФОРМА ЗАКАЗА ---
function openOrder(productName) {
    document.getElementById('order-section').scrollIntoView({behavior: 'smooth'});
    document.getElementById('comment').value = 'Хочу заказать: ' + productName;
}

function submitForm(event) {
    event.preventDefault();
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const comment = document.getElementById('comment').value;

    const subject = encodeURIComponent('Новый заказ с сайта GILDI KIDS');
    const body = encodeURIComponent(
        `Здравствуйте!\n\nМеня зовут: ${name}\nТелефон для связи: ${phone}\nКомментарий / заказ: ${comment}\n\nОтправлено с сайта GILDI KIDS`
    );

    window.location.href = `mailto:gildikids@yandex.ru?subject=${subject}&body=${body}`;
    document.getElementById('order-form').reset();
    alert('Спасибо! Сейчас откроется ваш почтовый клиент для отправки заказа на gildikids@yandex.ru. Если почта не настроена — напишите нам в MAX!');
}
