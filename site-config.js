(() => {
  // The Worker injects the CMS copy. A direct static export uses the same
  // controls, with labels from the template and questions from quiz.js.
  const data = document.getElementById('whlges-data');
  if (data) {
    try {
      const current = JSON.parse(data.textContent);
      if (current?.copy) { window.LANDING_CONFIG = current; return; }
    } catch { /* Continue with local labels if the embedded JSON is corrupt. */ }
  }
  if (window.LANDING_CONFIG?.copy) return;
  window.LANDING_CONFIG = {
    form: Boolean(document.querySelector('#contact-form') && document.querySelector('.inquiry')),
    telegram: document.querySelector('[data-telegram]')?.href || 'https://t.me/whlges',
    copy: {
      'cases-look': 'Рассмотреть проект',
      'cases-prev': 'Предыдущий',
      'cases-next': 'Следующий',
      'contact-8': document.querySelector('#contact-detail')?.placeholder || 'Ваш Telegram',
      'contact-phone': 'Ваш телефон',
      'contact-audit': 'разберём ваш сайт.',
      'contact-greeting': 'Здравствуйте! Хочу обсудить проект сайта.',
      'cost-other': 'Уточните свой вариант',
      'cost-links': 'Ссылки и задача',
      'cost-idea': 'Описание проекта',
      'cost-linkHint': 'https://… — что нужно улучшить',
      'cost-ideaHint': 'Продукт, аудитория, задача сайта',
      'cost-audit': 'Хочу также обсудить профессиональный аудит текущего сайта',
      'cost-lead': 'Получить предложение',
      'cost-note': 'Добавьте контакт и отправьте мне ответы в Telegram. Я предложу следующий шаг.'
    }
  };
})();
