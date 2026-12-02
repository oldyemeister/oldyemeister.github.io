(() => {
  const roster = document.querySelector('.arcade-roster');
  const buttons = [...roster.querySelectorAll('button')];
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  function select(index) {
    buttons.forEach((button, i) => {
      panels[i].hidden = i !== index;
      button.setAttribute('aria-pressed', String(i === index));
      button.tabIndex = i === index ? 0 : -1;
    });
  }
  buttons.forEach((button, i) => {
    const row = button.closest('.arcade-slot');
    row.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') select(i);
    });
    row.addEventListener('focusin', () => select(i));
    button.addEventListener('click', () => select(i));
    button.addEventListener('keydown', event => {
      const next = { ArrowDown: (i + 1) % buttons.length, ArrowUp: (i + buttons.length - 1) % buttons.length,
        Home: 0, End: buttons.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      buttons[next].focus();
    });
  });
  select(0);
  roster.hidden = false;
})();
