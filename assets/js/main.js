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

  const form = document.getElementById('repl');
  if (!form) return;

  const input = document.getElementById('cmd');
  const out = document.getElementById('out');
  const chips = [...document.querySelectorAll('[data-cmd]')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  let highlightTimer;
  let scrollFallbackTimer;
  let jumpGeneration = 0;

  const flashTarget = (body) => {
    clearTimeout(highlightTimer);
    body.classList.remove('is-target');
    void body.offsetWidth;
    body.classList.add('is-target');
    highlightTimer = setTimeout(() => body.classList.remove('is-target'), 2500);
  };

  const jump = (selector) => {
    const section = document.querySelector(selector);
    const body = section.querySelector('.section-body');
    if (!body) return;
    const generation = ++jumpGeneration;
    clearTimeout(scrollFallbackTimer);
    section.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    if (reduceMotion) {
      flashTarget(body);
      return;
    }
    const finish = () => {
      if (generation !== jumpGeneration) return;
      window.removeEventListener('scrollend', finish);
      clearTimeout(scrollFallbackTimer);
      flashTarget(body);
    };
    window.addEventListener('scrollend', finish, { once: true });
    scrollFallbackTimer = setTimeout(finish, 900);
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

  const run = (raw) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') { out.replaceChildren(); return; }
    history.push(cmd);
    histIndex = history.length;

    if (cmd === 'help') {
      echo(cmd, answers.help);
    } else if (cmd === 'meet') {
      jump('#meet');
    } else if (cmd === 'posts' || cmd === 'ls') {
      jump('#posts');
    } else if (cmd === 'chat' || cmd === 'channels') {
      jump('#channels');
    } else if (cmd === 'about' || cmd === 'whoami') {
      echo(cmd, answers.about);
    } else {
      echo(cmd, ['command not found: ' + cmd + '. Try \'help\'.']);
    }
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(input.value);
    input.value = '';
    input.focus();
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
    if (event.target === form) input.focus();
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      run(chip.dataset.cmd);
      input.focus();
    });
  });
})();
