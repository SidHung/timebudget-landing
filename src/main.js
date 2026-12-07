const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-header nav');

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  nav.classList.toggle('open', !isOpen);
});

document.querySelectorAll('.site-header a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton.setAttribute('aria-expanded', 'false');
    nav.classList.remove('open');
  });
});

document.querySelectorAll('.faq-item button').forEach((button) => {
  button.addEventListener('click', () => {
    const item = button.closest('.faq-item');
    const willOpen = !item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach((other) => {
      other.classList.remove('open');
      other.querySelector('button').setAttribute('aria-expanded', 'false');
    });
    if (willOpen) {
      item.classList.add('open');
      button.setAttribute('aria-expanded', 'true');
    }
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('visible'));
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

// Scoped comparison tabs: click, arrow keys, Home and End share one state.
document.querySelectorAll('[data-comparison-tabs]').forEach((comparison) => {
  const tabs = [...comparison.querySelectorAll('[role="tab"]')];
  const activate = (selected, moveFocus = false) => {
    tabs.forEach((tab) => {
      const isSelected = tab === selected;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !isSelected;
    });
    if (moveFocus) selected.focus();
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (event) => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      activate(tabs[next], true);
    });
  });
});

const timeboxDemo = document.querySelector('[data-timebox-demo]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (timeboxDemo && !reduceMotion.matches) {
  const hourRoll = timeboxDemo.querySelector('[data-hour-roll]');
  const taskBar = timeboxDemo.querySelector('[data-task-bar]');
  const choices = timeboxDemo.querySelectorAll('[data-duration]');
  const result = timeboxDemo.querySelector('[data-result]');
  const initialDuration = 180;
  const finalDuration = 60;
  const otherTimeboxes = 450;
  const capacity = 510;
  const fullScale = otherTimeboxes + initialDuration;
  let duration = initialDuration;
  let playing = false;
  let seenInView = false;
  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  const renderDuration = (minutes) => {
    hourRoll.style.setProperty('--tb-hour-row', 1 - minutes / 60);
    taskBar.style.setProperty('--tb-share', (minutes / fullScale) * 100 + '%');
  };

  const renderStatus = () => {
    const excess = otherTimeboxes + duration - capacity;
    choices.forEach((choice) => choice.toggleAttribute('data-current', Number(choice.dataset.duration) === duration));
    result.toggleAttribute('data-fits', excess === 0);
    result.textContent = excess > 0 ? (excess / 60) + 'h over' : 'Fits today';
  };

  const adjust = async (minutes) => {
    if (minutes === duration) return;
    timeboxDemo.dataset.step = 'shift';
    renderDuration(minutes);
    await wait(630);
    delete timeboxDemo.dataset.step;
    duration = minutes;
    renderStatus();
  };

  const showAdjustment = async () => {
    playing = true;
    timeboxDemo.removeAttribute('data-finished');
    await adjust(initialDuration);
    await wait(330);
    timeboxDemo.setAttribute('data-menu-open', '');
    await wait(320);
    timeboxDemo.setAttribute('data-selecting', '');
    await wait(430);
    timeboxDemo.removeAttribute('data-menu-open');
    timeboxDemo.removeAttribute('data-selecting');
    await adjust(finalDuration);
    timeboxDemo.setAttribute('data-finished', '');
    playing = false;
  };

  renderDuration(duration);
  renderStatus();
  timeboxDemo.setAttribute('data-animated', '');

  const autoplay = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      seenInView = false;
    } else if (entry.intersectionRatio >= 0.55 && !seenInView) {
      seenInView = true;
      if (!playing) void showAdjustment();
    }
  }, { threshold: [0, 0.55] });
  autoplay.observe(timeboxDemo);
}
