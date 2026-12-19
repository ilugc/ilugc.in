(() => {
  const clock = document.getElementById('clock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 1000);
  }

  // Mobile menu: state changes immediately on click; Escape and outside taps close it.
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const mobileNav = document.querySelector('.nav-mobile');
  if (menuBtn && mobileNav) {
    const isOpen = () => mobileNav.classList.contains('open');
    const setMenu = (open) => {
      mobileNav.classList.toggle('open', open);
      mobileNav.toggleAttribute('inert', !open);
      menuBtn.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    };

    menuBtn.addEventListener('click', () => setMenu(!isOpen()));
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !isOpen()) return;
      setMenu(false);
      menuBtn.focus();
    });
    document.addEventListener('click', (event) => {
      if (!isOpen() || menuBtn.contains(event.target) || mobileNav.contains(event.target)) return;
      setMenu(false);
    });
    mobileNav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });
  }

  document.querySelectorAll('.post-nav a').forEach((link) => {
    const press = () => link.classList.add('is-pressed');
    const release = () => link.classList.remove('is-pressed');
    link.addEventListener('pointerdown', press);
    link.addEventListener('pointerup', release);
    link.addEventListener('pointercancel', release);
    link.addEventListener('pointerleave', release);
    link.addEventListener('blur', release);
  });

  const form = document.getElementById('repl');
  if (!form) return;

  const input = document.getElementById('cmd');
  const out = document.getElementById('out');
  const chips = [...document.querySelectorAll('[data-cmd]')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const history = [];
  let histIndex = 0;

  const echo = (cmd, lines) => {
    const block = document.createElement('div');
    block.className = 'out-block';
    const head = document.createElement('p');
    head.className = 'out-cmd';
    head.textContent = 'ilugc@chennai:~$ ' + cmd;
    const body = document.createElement('pre');
    body.className = 'out-body';
    body.textContent = lines.join('\n');
    block.append(head, body);
    out.replaceChildren(block);
    out.scrollTo({
      top: out.scrollHeight,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  const jump = (selector) => {
    const section = document.querySelector(selector);
    if (!section) return;
    section.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  // Moving to a section drops focus so a phone keyboard cannot pull the view back.
  const leaveTerminal = (selector) => {
    input.blur();
    jump(selector);
    return true;
  };

  const answers = {
    help: [
      'help    show this list',
      'meet    when and where we meet',
      'posts   jump to recent posts',
      'chat    IRC, Matrix, mailing list',
      'about   what ILUGC is',
      'clear   clear this output',
    ],
    about: [
      'Indian Linux Users\' Group, Chennai, started in 1997. One of the oldest Linux users groups in India. We conduct meetings on second Saturday of every month at IIT.',
    ],
  };

  // Returns true when the command moves the page away from the terminal.
  const run = (raw) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return false;
    if (cmd === 'clear') {
      out.replaceChildren();
      return false;
    }
    history.push(cmd);
    histIndex = history.length;

    if (cmd === 'meet') return leaveTerminal('#meet');
    if (cmd === 'posts' || cmd === 'ls') return leaveTerminal('#posts');
    if (cmd === 'chat' || cmd === 'channels') return leaveTerminal('#channels');

    if (cmd === 'help') {
      echo(cmd, answers.help);
    } else if (cmd === 'about' || cmd === 'whoami') {
      echo(cmd, answers.about);
    } else {
      echo(cmd, ['command not found: ' + cmd + '. Try \'help\'.']);
    }
    return false;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(input.value);
    input.value = '';
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp') {
      if (!history.length) return;
      event.preventDefault();
      histIndex = Math.max(0, histIndex - 1);
      input.value = history[histIndex] || '';
    } else if (event.key === 'ArrowDown') {
      if (!history.length) return;
      event.preventDefault();
      histIndex = Math.min(history.length, histIndex + 1);
      input.value = history[histIndex] || '';
    } else if (event.key === 'Escape') {
      input.value = '';
    }
  });

  form.addEventListener('click', (event) => {
    if (event.target === form) input.focus({ preventScroll: true });
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const navigated = run(chip.dataset.cmd);
      if (!navigated && finePointer) input.focus({ preventScroll: true });
    });
  });
})();
