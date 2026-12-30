'use strict';

(() => {
  const root = document.documentElement;
  const tools = document.querySelector('.tools');
  const themeButton = document.getElementById('theme');
  const languageButtons = [...document.querySelectorAll('[data-language]')];
  const tabs = document.querySelector('.tabs');
  const buttons = [...tabs.querySelectorAll('[role=tab]')];
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  const scheme = window.matchMedia('(prefers-color-scheme: dark)');
  const translate = (chinese, english) => root.dataset.lang === 'zh' ? chinese : english;

  function save(name, value) {
    try { localStorage.setItem('bo-li.' + name, value); } catch (ignore) {}
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    const action = theme === 'dark' ? translate('切换到浅色模式', 'Switch to light mode') :
      translate('切换到深色模式', 'Switch to dark mode');
    themeButton.setAttribute('aria-label', action);
    themeButton.title = action;
  }

  function setLanguage(lang) {
    root.dataset.lang = lang;
    root.lang = lang === 'en' ? 'en' : 'zh-CN';
    languageButtons.forEach(button => button.setAttribute('aria-pressed', String(lang === button.dataset.language)));
    document.title = translate('李博 · Bo Li | 清华大学', 'Bo Li · 李博 | Tsinghua University');
    document.querySelector('meta[name=description]').content = translate(
      '李博的个人主页，记录在清华大学的学习、数学竞赛经历、论文与开源贡献。',
      'Bo Li at Tsinghua University. News, mathematics competitions, papers and open-source contributions.'
    );
    document.querySelector('.portrait img').alt = translate('李博', 'Bo Li');
    document.querySelector('#university').href = 'https://www.tsinghua.edu.cn/' + (lang === 'en' ? 'en/' : '');
    document.querySelector('.to-top').setAttribute('aria-label', translate('回到顶部', 'Back to top'));
    tabs.setAttribute('aria-label', translate('近期动态、论文与开源贡献', 'News, papers and open source'));
    setTheme(root.dataset.theme || (scheme.matches ? 'dark' : 'light'));
  }

  function setPanel(index, animate = false) {
    buttons.forEach((button, i) => {
      const selected = i === index;
      button.tabIndex = selected ? 0 : -1;
      button.setAttribute('aria-selected', String(selected));
      panels[i].hidden = !selected;
      panels[i].classList.toggle('revealed', selected && animate);
    });
    document.querySelector('.skip').href = '#' + panels[index].id;
    const skip = document.querySelector('.skip');
    const label = lang => buttons[index].querySelector('[lang="' + lang + '"]').textContent;
    skip.querySelector('[lang="zh-CN"]').textContent = '跳至' + label('zh-CN');
    skip.querySelector('[lang="en"]').textContent = 'Skip to ' + label('en').toLowerCase();
  }

  function updateAddress(change) {
    // Local previews still work when the browser disallows replacing file URLs.
    try {
      const url = new URL(location.href);
      change(url);
      history.replaceState(null, '', url.href);
    } catch (ignore) {}
  }

  function chooseTab(index) {
    setPanel(index, true);
    updateAddress(url => { url.hash = index === 0 ? '' : panels[index].id; });
  }

  let followSystem = !root.dataset.theme;
  themeButton.addEventListener('click', () => {
    followSystem = false;
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    save('theme', root.dataset.theme);
  });
  scheme.addEventListener?.('change', event => {
    if (followSystem) setTheme(event.matches ? 'dark' : 'light');
  });

  languageButtons.forEach(button => {
    button.addEventListener('click', () => {
      setLanguage(button.dataset.language);
      save('lang', root.dataset.lang);
      updateAddress(url => url.searchParams.set('lang', root.dataset.lang));
    });
  });
  buttons.forEach((button, i) => {
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', button.id);
    panels[i].tabIndex = 0;
    button.addEventListener('click', () => chooseTab(i));
    button.addEventListener('keydown', event => {
      let next;
      switch (event.key) {
        case 'ArrowRight': next = (i + 1) % buttons.length; break;
        case 'ArrowLeft': next = (i + buttons.length - 1) % buttons.length; break;
        case 'Home': next = 0; break;
        case 'End': next = buttons.length - 1; break;
        default: return;
      }
      event.preventDefault();
      chooseTab(next);
      buttons[next].focus();
    });
  });
  const panelFromAddress = () => panels.findIndex(panel => '#' + panel.id === location.hash);
  window.addEventListener('hashchange', () => {
    const index = panelFromAddress();
    if (index >= 0 || !location.hash) setPanel(Math.max(0, index));
  });
  document.querySelector('.to-top').addEventListener('click', event => {
    event.preventDefault();
    window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    languageButtons.find(button => button.getAttribute('aria-pressed') === 'true').focus({preventScroll:true});
  });
  setLanguage(root.dataset.lang);
  setPanel(Math.max(0, panelFromAddress()));
  tools.hidden = tabs.hidden = false;
  root.classList.add('ready');
})();
