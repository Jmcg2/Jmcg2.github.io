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
}

window.onload = function () {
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
