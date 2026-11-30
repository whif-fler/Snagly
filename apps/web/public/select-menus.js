'use strict';

// Accessible custom select menus. This is independent of the download state;
// app.js only calls initSelectMenus() once during startup.

/* ---- Custom select menus ---- */
const selectMenuState = { close: null };

function initSelectMenus() {
  document.querySelectorAll('select').forEach((select) => {
    if (select.dataset.enhanced === 'true') return;
    select.dataset.enhanced = 'true';

    const menuId = `${select.id}Menu`;
    const triggerId = `${select.id}Trigger`;

    const wrap = document.createElement('div');
    wrap.className = 'select';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'select-trigger';
    trigger.id = triggerId;
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', menuId);

    const labelEl = select.id ? document.querySelector(`label[for="${CSS.escape(select.id)}"]`) : null;
    const baseName = labelEl
      ? labelEl.textContent.trim()
      : select.getAttribute('aria-label') || select.id || 'Choose';
    if (labelEl) {
      if (!labelEl.id) labelEl.id = `${select.id}Label`;
      labelEl.setAttribute('for', triggerId);
    }
    const setTriggerName = (text) => {
      trigger.setAttribute('aria-label', text ? `${baseName}: ${text}` : baseName);
    };

    const valueEl = document.createElement('span');
    valueEl.className = 'select-value';

    const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    chevron.setAttribute('class', 'select-chevron');
    chevron.setAttribute('viewBox', '0 0 12 12');
    chevron.setAttribute('aria-hidden', 'true');
    chevron.innerHTML =
      '<path fill="currentColor" d="M6 9.3 3.7 7a.75.75 0 0 1 1.06-1.06L6 7.19l1.24-1.24A.75.75 0 0 1 8.3 7L6 9.31Z"/>';

    trigger.append(valueEl, chevron);

    const menu = document.createElement('div');
    menu.className = 'select-menu';
    menu.id = menuId;
    menu.setAttribute('role', 'listbox');
    menu.hidden = true;
    menu.tabIndex = -1;
    if (labelEl) menu.setAttribute('aria-labelledby', labelEl.id);

    select.classList.add('select-native');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');
    select.after(wrap);
    wrap.append(trigger, menu);

    let activeIndex = -1;

    const options = () => Array.from(select.options);

    function setActive(index) {
      const items = Array.from(menu.children);
      if (!items.length) return;
      items.forEach((el) => el.classList.remove('active'));
      activeIndex = index;
      const el = items[index];
      if (!el) return;
      el.classList.add('active');
      trigger.setAttribute('aria-activedescendant', el.id);
      el.scrollIntoView({ block: 'nearest' });
    }

    function moveActive(delta) {
      const items = Array.from(menu.children);
      if (!items.length) return;
      let index = activeIndex;
      for (let n = 0; n < items.length; n++) {
        index = (index + delta + items.length) % items.length;
        if (items[index].getAttribute('aria-disabled') !== 'true') {
          setActive(index);
          return;
        }
      }
    }

    function render() {
      menu.innerHTML = '';
      options().forEach((opt, index) => {
        if (opt.hidden) return;
        const item = document.createElement('div');
        item.className = 'select-option';
        item.id = `${select.id}Opt${index}`;
        item.setAttribute('role', 'option');
        item.dataset.value = opt.value;
        item.setAttribute('aria-selected', String(opt.value === select.value));
        if (opt.disabled) item.setAttribute('aria-disabled', 'true');

        const label = document.createElement('span');
        label.className = 'option-label';
        label.textContent = opt.textContent;

        const check = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        check.setAttribute('class', 'check');
        check.setAttribute('viewBox', '0 0 13 13');
        check.setAttribute('aria-hidden', 'true');
        check.innerHTML =
          '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m2.5 6.8 2.6 2.6 5.4-5.6"/>';

        item.append(label, check);
        item.addEventListener('click', () => choose(opt.value));
        menu.append(item);
      });

      const selected = select.options[select.selectedIndex];
      const text = selected ? selected.textContent.trim() : '';
      valueEl.textContent = selected ? selected.textContent : 'Choose…';
      valueEl.title = text;
      setTriggerName(text);
      trigger.disabled = select.disabled;
    }

    function choose(value) {
      const opt = options().find((o) => o.value === value);
      if (!opt || opt.disabled) return;
      select.value = value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      render();
      close();
      trigger.focus();
    }

    function position() {
      menu.classList.remove('up', 'right');
      let rect = menu.getBoundingClientRect();
      if (rect.bottom > window.innerHeight - 10 && trigger.getBoundingClientRect().top > rect.height + 10) {
        menu.classList.add('up');
        rect = menu.getBoundingClientRect();
      }
      if (rect.right > window.innerWidth - 12) menu.classList.add('right');
    }

    function open() {
      if (select.disabled) return;
      if (selectMenuState.close) selectMenuState.close();
      render();
      menu.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      position();
      const selectedIndex = options().findIndex((o) => o.value === select.value && !o.disabled);
      if (selectedIndex >= 0) setActive(selectedIndex);
      selectMenuState.close = close;
      document.addEventListener('pointerdown', onPointerDown, true);
      document.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('resize', close);
      window.addEventListener('scroll', onWindowScroll, true);
    }

    function close() {
      if (menu.hidden) return;
      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      trigger.removeAttribute('aria-activedescendant');
      menu.querySelectorAll('.active').forEach((el) => el.classList.remove('active'));
      activeIndex = -1;
      if (selectMenuState.close === close) selectMenuState.close = null;
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', onWindowScroll, true);
    }

    function onPointerDown(event) {
      if (!wrap.contains(event.target)) close();
    }

    function onWindowScroll(event) {
      if (menu.contains(event.target)) return;
      close();
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        trigger.focus();
        return;
      }
      if (event.key === 'Tab') {
        close();
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        moveActive(1);
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        moveActive(-1);
        return;
      }
      if (event.key === 'Home') {
        event.preventDefault();
        setActive(0);
        return;
      }
      if (event.key === 'End') {
        event.preventDefault();
        setActive(menu.children.length - 1);
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        const el = menu.children[activeIndex];
        if (el && el.getAttribute('aria-disabled') !== 'true') choose(el.dataset.value);
        return;
      }
      if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const ch = event.key.toLowerCase();
        const items = Array.from(menu.children);
        const start = activeIndex < 0 ? 0 : activeIndex + 1;
        for (let n = 0; n < items.length; n++) {
          const index = (start + n) % items.length;
          const el = items[index];
          if (el.getAttribute('aria-disabled') === 'true') continue;
          if (el.textContent.trim().toLowerCase().startsWith(ch)) {
            event.preventDefault();
            setActive(index);
            break;
          }
        }
      }
    }

    trigger.addEventListener('click', () => {
      if (menu.hidden) open();
      else close();
    });

    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (menu.hidden) open();
      }
    });

    const observer = new MutationObserver(render);
    observer.observe(select, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled', 'label']
    });

    select._syncMenu = render;
    render();
  });
}

window.initSelectMenus = initSelectMenus;
