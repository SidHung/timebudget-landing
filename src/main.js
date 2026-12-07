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

const root = document.querySelector('[data-timebox-demo]');
if (root) {
  const play = root.querySelector('[data-play]');
  const picker = root.querySelector('#tb-motion-timebox');
  const options = root.querySelector('#tb-motion-options');
  const choices = [...options.querySelectorAll('[data-duration]')];
  const demoChoice = options.querySelector('[data-duration="60"]');
  const hourRoll = root.querySelector('[data-hour-roll]');
  const taskBar = root.querySelector('[data-task-bar]');
  const result = root.querySelector('[data-result]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dayCapacity = 510;
  const otherTimeboxes = 450;
  const initialDuration = 180;
  const demoDuration = 60;
  const fullScale = otherTimeboxes + initialDuration;
  let duration = initialDuration;
  let busy = false;
  const pause = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  const setOpen = (open) => {
    options.inert = !open;
    picker.setAttribute('aria-expanded', String(open));
  };

  const setBusy = (value) => {
    busy = value;
    [picker, play, ...choices].forEach((button) => {
      if (value) button.setAttribute('aria-disabled', 'true');
      else button.removeAttribute('aria-disabled');
    });
  };

  const adjustDuration = async (nextDuration) => {
    if (nextDuration === duration) return;
    root.dataset.step = 'shift';
    const hours = nextDuration / 60;
    hourRoll.style.setProperty('--tb-hour-row', 1 - hours);
    taskBar.style.setProperty('--tb-share', (nextDuration / fullScale) * 100 + '%');

    if (!reducedMotion.matches) await pause(630);

    duration = nextDuration;
    root.dataset.step = 'settled';
    choices.forEach((choice) => choice.setAttribute('aria-pressed', String(Number(choice.dataset.duration) === duration)));
    picker.setAttribute('aria-label', 'Launch post Timebox, ' + hours + (hours === 1 ? ' hour' : ' hours'));
    const excess = otherTimeboxes + duration - dayCapacity;
    result.toggleAttribute('data-fits', excess <= 0);
    result.textContent = excess > 0 ? (excess / 60) + 'h over' : 'Fits today';
  };

  picker.addEventListener('click', () => {
    if (!busy) setOpen(options.inert);
  });

  options.addEventListener('click', async (event) => {
    const choice = event.target.closest('[data-duration]');
    if (!choice || busy) return;
    picker.focus();
    setOpen(false);
    setBusy(true);
    await adjustDuration(Number(choice.dataset.duration));
    setBusy(false);
    if (reducedMotion.matches) play.textContent = duration === demoDuration ? 'Show original' : 'Show adjustment';
  });

  const pickerGroup = picker.parentElement;
  pickerGroup.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || options.inert || busy) return;
    event.preventDefault();
    picker.focus();
    setOpen(false);
  });
  pickerGroup.addEventListener('focusout', (event) => {
    if (!busy && !pickerGroup.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener('pointerdown', (event) => {
    if (!busy && !pickerGroup.contains(event.target)) setOpen(false);
  });

  if (reducedMotion.matches) play.textContent = 'Show adjustment';
  play.addEventListener('click', async () => {
    if (busy) return;
    setOpen(false);
    setBusy(true);
    if (reducedMotion.matches) {
      const showBefore = duration === demoDuration;
      await adjustDuration(showBefore ? initialDuration : demoDuration);
      play.textContent = showBefore ? 'Show adjustment' : 'Show original';
      setBusy(false);
      return;
    }

    play.textContent = 'Playing…';
    await adjustDuration(initialDuration);
    await pause(180);
    setOpen(true);
    await pause(320);
    demoChoice.setAttribute('data-demo-target', '');
    await pause(430);
    setOpen(false);
    demoChoice.removeAttribute('data-demo-target');
    await adjustDuration(demoDuration);
    play.textContent = 'Replay demo';
    setBusy(false);
  });
}
