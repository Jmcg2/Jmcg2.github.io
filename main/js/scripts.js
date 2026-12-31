//Set light/dark preset
var currentThemeDark = true;
var showingFooter = false;

var TxtType = function (el, toRotate, period) {
    this.toRotate = toRotate;
    this.el = el;
    this.loopNum = 0;
    this.period = parseInt(period, 10) || 2000;
    this.txt = '';
    this.tick();
    this.isDeleting = false;
};

TxtType.prototype.tick = function () {
    var i = this.loopNum % this.toRotate.length;
    var fullTxt = this.toRotate[i];

    if (this.isDeleting) {
        this.txt = fullTxt.substring(0, this.txt.length - 1);
    } else {
        this.txt = fullTxt.substring(0, this.txt.length + 1);
    }

    // a zero-width space keeps the caret in place while the text is empty
    this.el.querySelector('.wrap').textContent = this.txt || '\u200b';

    var that = this;
    var delta = 200 - Math.random() * 100;

    if (this.isDeleting) { delta /= 2; }

    if (!this.isDeleting && this.txt === fullTxt) {
        delta = this.period;
        this.isDeleting = true;
    } else if (this.isDeleting && this.txt === '') {
        this.isDeleting = false;
        this.loopNum++;
        delta = 500;
    }

    setTimeout(function () {
        that.tick();
    }, delta);
};

function savePDF() {
    const filename = 'Resume_James_McGoldrick';
    const filepath = 'Resume_James_McGoldrick.pdf';
    const link = document.createElement('a');

    link.href = filepath;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return;
}

function printPDF() {
    const iframe = document.createElement('iframe');

    iframe.style.visibility = 'hidden';
    iframe.style.position = 'fixed';
    iframe.style.top = '0';
    iframe.style.left = '0';
    iframe.src = 'Resume_James_McGoldrick.pdf';

    iframe.onload = function () {
        this.contentWindow.focus();
        this.contentWindow.print();
    };

    document.body.appendChild(iframe);

    return;
}

function toggleFooter() {
    const footer = document.getElementById('footer-text');
    const selector = document.getElementById('contactInfoSelector');

    showingFooter = !showingFooter;

    footer.hidden = !showingFooter;
    selector.textContent = showingFooter ? 'Hide contact' : 'Contact';
    selector.closest('button').setAttribute('aria-expanded', showingFooter);
}

function toggleDarkMode() {
    const selector = document.getElementById('darkModeSelector');

    currentThemeDark = !currentThemeDark;

    document.documentElement.dataset.theme = currentThemeDark ? 'dark' : 'light';
    selector.textContent = currentThemeDark ? 'Light theme' : 'Dark theme';

    // keep the browser bar on the current theme's sage
    const sage = getComputedStyle(document.documentElement).getPropertyValue('--sage').trim();
    document.querySelector('meta[name="theme-color"]').content = sage;
}

// space left above a card when the arrows scroll to it
const cardGap = 16;

// where an arrow press is heading, so quick presses count from there
var cardScrollTarget = null;
var cardScrollTimer;

function maxScroll() {
    return document.documentElement.scrollHeight - window.innerHeight;
}

function scrollToCard(direction) {
    const from = cardScrollTarget ?? window.scrollY;
    // the page top comes first, so going back from the first card shows the header
    const stops = [0];

    document.querySelectorAll('.card').forEach(function (card) {
        const top = card.getBoundingClientRect().top + window.scrollY - cardGap;
        stops.push(Math.min(Math.max(top, 0), maxScroll()));
    });

    // 2px of slack absorbs fractional scroll positions
    const target = direction > 0
        ? stops.find(function (stop) { return stop > from + 2; })
        : stops.reverse().find(function (stop) { return stop < from - 2; });

    if (target === undefined) { return; }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    cardScrollTarget = target;
    window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' });
    updateCardArrows();
}

function updateCardArrows() {
    const position = cardScrollTarget ?? window.scrollY;

    document.getElementById('previousCard').setAttribute('aria-disabled', position <= 2);
    document.getElementById('nextCard').setAttribute('aria-disabled', position >= maxScroll() - 2);

    // the scroll has settled once no scroll event arrives for a moment
    clearTimeout(cardScrollTimer);
    cardScrollTimer = setTimeout(function () {
        if (cardScrollTarget !== null) {
            cardScrollTarget = null;
            updateCardArrows();
        }
    }, 150);
}

window.addEventListener('scroll', updateCardArrows, { passive: true });
window.addEventListener('resize', updateCardArrows);

window.onload = function () {
    updateCardArrows();

    // leave the first title standing for visitors who ask for less motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }

    var elements = document.getElementsByClassName('typewrite');
    for (var i = 0; i < elements.length; i++) {
        var toRotate = elements[i].getAttribute('data-type');
        var period = elements[i].getAttribute('data-period');
        if (toRotate) {
            new TxtType(elements[i], JSON.parse(toRotate), period);
        }
    }
};
