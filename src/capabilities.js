(() => {
  'use strict';
  const screen = document.getElementById('capabilities');
  if (!screen) return;
  const find = selector => screen.querySelector(selector);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.getElementById('motion');
  const canAnimate = () => !reduced.matches && (!motion || motion.checked);
  const running = new Set(), latest = new WeakMap();
  function animate(element, frames, options = {}) {
    latest.get(element)?.cancel();
    if (!canAnimate()) return;
    const animation = element.animate(frames, { duration:380, easing:'cubic-bezier(.22,1,.36,1)', ...options });
    latest.set(element, animation); running.add(animation);
    animation.addEventListener('finish', () => running.delete(animation), { once:true });
    animation.addEventListener('cancel', () => running.delete(animation), { once:true });
    return animation;
  }
  function enter(element, delay = 0) {
    animate(element, [{ opacity:0, transform:'translateY(14px) scale(.975)', filter:'blur(4px)' }, { opacity:1, transform:'translateY(0) scale(1)', filter:'blur(0)' }], { duration:440, delay, fill:'backwards' });
  }
  function switchPane(host, name, transition = true) {
    const panes = [...host.children].filter(node => node.hasAttribute('data-pane'));
    const current = panes.find(node => !node.hidden), next = panes.find(node => node.dataset.pane === name);
    if (!next || current === next) return;
    host.querySelectorAll('.cap-transition-ghost').forEach(node => node.remove());
    if (current && transition && canAnimate()) {
      const currentStyle = getComputedStyle(current);
      const startingFrame = { opacity:currentStyle.opacity, transform:currentStyle.transform, filter:currentStyle.filter };
      latest.get(current)?.cancel();
      const ghost = current.cloneNode(true);
      [ghost, ...ghost.querySelectorAll('*')].forEach(node => [...node.attributes].forEach(attr => { if (attr.name.startsWith('data-') || attr.name === 'id') node.removeAttribute(attr.name); }));
      ghost.querySelectorAll('input,button,select,textarea').forEach(node => { node.disabled = true; });
      ghost.inert = true; ghost.setAttribute('aria-hidden','true'); ghost.classList.add('cap-transition-ghost');
      Object.assign(ghost.style, { left:`${current.offsetLeft}px`, top:`${current.offsetTop}px`, width:`${current.offsetWidth}px`, height:`${current.offsetHeight}px`, right:'auto', bottom:'auto' });
      host.append(ghost);
      const exit = animate(ghost, [startingFrame, { opacity:0, transform:'translateY(-10px) scale(.97)', filter:'blur(5px)' }], { duration:220 });
      if (exit) { exit.onfinish = () => ghost.remove(); exit.oncancel = () => ghost.remove(); } else ghost.remove();
    }
    panes.forEach(node => { node.hidden = node !== next; node.inert = node !== next; });
    if (transition) enter(next);
  }
  function quietMotion() {
    if (canAnimate()) return;
    [...running].forEach(animation => animation.cancel());
    screen.querySelectorAll('.cap-transition-ghost').forEach(node => node.remove());
  }
  reduced.addEventListener('change', quietMotion); motion?.addEventListener('change', quietMotion);

  const initialRequests = [
    { id:'1048', name:'Манометр МП-100', status:'new' },
    { id:'1049', name:'Термометр ТС-01', status:'review' },
    { id:'1050', name:'Весы ВЛ-220', status:'ready' },
    { id:'1051', name:'Датчик давления', status:'new' }
  ];
  let requests = initialRequests.map(row => ({ ...row }));
  const statusNames = { new:'Новая', review:'В работе', ready:'Готова' }, selected = new Set();
  const search = find('[data-registry-search]'), filter = find('[data-registry-filter]');
  const rows = find('[data-registry-rows]'), selectAll = find('[data-registry-all]');
  const bulk = find('[data-registry-bulk]'), registryFeedback = find('[data-registry-feedback]');
  const visible = () => requests.filter(row => (filter.value === 'all' || row.status === filter.value) && `${row.id} ${row.name}`.toLocaleLowerCase('ru').includes(search.value.trim().toLocaleLowerCase('ru')));
  function updateSelection() {
    const available = visible().filter(row => row.status === 'new');
    selectAll.disabled = !available.length;
    selectAll.checked = !!available.length && available.every(row => selected.has(row.id));
    selectAll.indeterminate = available.some(row => selected.has(row.id)) && !selectAll.checked;
    bulk.disabled = selected.size === 0;
    find('[data-registry-selected]').textContent = selected.size || '';
    rows.querySelectorAll('input').forEach(input => { input.checked = selected.has(input.value); });
    registryFeedback.textContent = selected.size ? `Выбрано заявок: ${selected.size}` : 'Для передачи в работу выберите новые заявки';
  }
  function renderRegistry(transition = true) {
    const previous = new Map([...rows.children].map(row => [row.dataset.requestId, row.getBoundingClientRect().top]));
    const list = visible(), ids = new Set(list.map(row => row.id));
    [...selected].forEach(id => { if (!ids.has(id)) selected.delete(id); });
    rows.replaceChildren(...list.map(row => {
      const tr = document.createElement('tr'); tr.dataset.requestId = row.id;
      const checkCell = document.createElement('td'); checkCell.className = 'cap-check-cell';
      const check = document.createElement('input'); check.type = 'checkbox'; check.value = row.id;
      check.disabled = row.status !== 'new'; check.setAttribute('aria-label', `Выбрать заявку ${row.id}: ${row.name}${check.disabled ? ', уже обработана' : ''}`);
      check.addEventListener('change', () => { check.checked ? selected.add(row.id) : selected.delete(row.id); updateSelection(); });
      checkCell.append(check);
      const nameCell = document.createElement('td'); nameCell.textContent = row.name; nameCell.title = `${row.id} · ${row.name}`;
      const statusCell = document.createElement('td'), status = document.createElement('span');
      status.className = 'cap-status'; status.dataset.status = row.status; status.textContent = statusNames[row.status]; statusCell.append(status);
      tr.append(checkCell, nameCell, statusCell); return tr;
    }));
    find('[data-registry-empty]').hidden = !!list.length;
    find('[data-registry-count]').textContent = `${list.length} из ${requests.length}`;
    updateSelection();
    if (transition) {
      [...rows.children].forEach((row,index) => {
        const delta = previous.has(row.dataset.requestId) ? previous.get(row.dataset.requestId) - row.getBoundingClientRect().top : 14;
        animate(row, [{ opacity:.15, transform:`translateY(${delta || 9}px)`, filter:'blur(3px)' }, { opacity:1, transform:'translateY(0)', filter:'blur(0)' }], { duration:380, delay:index*35, fill:'backwards' });
      });
      if (!list.length) enter(find('[data-registry-empty]'));
    }
  }
  [search, filter].forEach(control => control.addEventListener('input', () => { renderRegistry(); registryFeedback.textContent = `Найдено заявок: ${visible().length}`; }));
  selectAll.addEventListener('change', () => { visible().filter(row => row.status === 'new').forEach(row => selectAll.checked ? selected.add(row.id) : selected.delete(row.id)); updateSelection(); });
  bulk.addEventListener('click', () => {
    const count = selected.size;
    requests.forEach(row => { if (selected.has(row.id)) row.status = 'review'; });
    selected.clear(); renderRegistry(); registryFeedback.textContent = `Передано в работу: ${count}`;
  });
  function clearFilters() { search.value = ''; filter.value = 'all'; selected.clear(); renderRegistry(); }
  find('[data-registry-clear]').addEventListener('click', () => { clearFilters(); registryFeedback.textContent = 'Поиск сброшен'; search.focus({ preventScroll:true }); });
  find('[data-registry-reset]').addEventListener('click', () => { requests = initialRequests.map(row => ({ ...row })); clearFilters(); registryFeedback.textContent = 'Исходные заявки восстановлены'; });
  renderRegistry(false);

  const design = find('.cap-design'), designStage = find('[data-design-stage]');
  const designFeedback = find('[data-design-feedback]'), theme = find('[data-demo-theme]');
  const viewButtons = [...screen.querySelectorAll('[data-design-view]')];
  function designView(name, moveFocus = false) {
    const focusedPane = designStage.contains(document.activeElement);
    switchPane(designStage, name);
    find('[data-design-switch]').dataset.view = name;
    viewButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.designView === name)));
    if (focusedPane && moveFocus) viewButtons.find(button => button.dataset.designView === name).focus({ preventScroll:true });
  }
  function refreshCard() {
    find('[data-demo-card-title]').textContent = find('[data-demo-project]').value.trim() || 'Новый продукт';
    find('[data-demo-card-detail]').textContent = `Уведомления ${find('[data-demo-notifications]').checked ? 'включены' : 'выключены'}`;
  }
  viewButtons.forEach(button => button.addEventListener('click', () => designView(button.dataset.designView)));
  find('[data-demo-edit]').addEventListener('click', () => { designView('form',true); find('[data-demo-project]').focus({ preventScroll:true }); });
  theme.addEventListener('click', () => {
    const dark = design.dataset.demoMode !== 'dark'; design.dataset.demoMode = dark ? 'dark' : 'light';
    theme.textContent = dark ? '☀' : '◐'; theme.setAttribute('aria-label', `Включить ${dark ? 'светлую' : 'тёмную'} тему`);
    animate(designStage, [{ opacity:.4, transform:'scale(.97)' }, { opacity:1, transform:'scale(1)' }], { duration:420 });
    designFeedback.textContent = `${dark ? 'Тёмная' : 'Светлая'} тема применена к компонентам`;
  });
  const swatches = [...screen.querySelectorAll('[data-demo-accent]')];
  swatches.forEach(button => button.addEventListener('click', () => {
    design.style.setProperty('--demo-accent', button.dataset.demoAccent);
    swatches.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    animate(designStage, [{ opacity:.55, transform:'translateY(5px) scale(.98)' }, { opacity:1, transform:'translateY(0) scale(1)' }], { duration:360 });
    designFeedback.textContent = 'Цвет компонентов обновлён';
  }));
  find('[data-demo-radius]').addEventListener('input', event => {
    design.style.setProperty('--demo-radius', `${event.target.value}px`);
    find('[data-demo-radius-value]').textContent = Number(event.target.value).toLocaleString('ru-RU',{maximumFractionDigits:1});
    designFeedback.textContent = `Радиус компонентов: ${event.target.value} px`;
  });
  find('[data-demo-project]').addEventListener('input', refreshCard);
  find('[data-demo-notifications]').addEventListener('change', () => { refreshCard(); designFeedback.textContent = find('[data-demo-card-detail]').textContent; });
  find('[data-design-form]').addEventListener('submit', event => {
    event.preventDefault();
    const input = find('[data-demo-project]');
    if (!input.value.trim()) { input.setCustomValidity('Введите название проекта'); input.reportValidity(); return; }
    input.setCustomValidity(''); refreshCard(); designView('card',true); designFeedback.textContent = 'Проект сохранён. Показана карточка';
  });
  find('[data-demo-project]').addEventListener('input', event => event.target.setCustomValidity(''));

  const amount = find('[data-flow-amount]'), flowAction = find('[data-flow-action]');
  const flowStage = find('[data-flow-stage]'), flowFeedback = find('[data-flow-feedback]');
  let flowState = 'draft';
  const needsApproval = () => Number(amount.value) > 50000;
  function renderFlow(transition = true) {
    amount.readOnly = flowState !== 'draft';
    const valid = amount.validity.valid && amount.value !== '';
    const labels = { draft:'Отправить', review:'Согласовать', approved:'Новая заявка' };
    flowAction.replaceChildren(document.createTextNode(labels[flowState] + ' '));
    const icon = document.createElement('span'); icon.setAttribute('aria-hidden','true'); icon.textContent = flowState === 'approved' ? '↺' : '↗'; flowAction.append(icon);
    flowAction.disabled = !valid;
    find('[data-flow-route-text]').textContent = !valid ? 'Введите сумму от 1 ₽' : needsApproval() ? 'Через согласование' : 'Сразу в работу';
    const sequence = needsApproval() ? ['draft','review','approved'] : ['draft','approved'];
    screen.querySelectorAll('[data-flow-step]').forEach(step => {
      const current = step.dataset.flowStep === flowState;
      if (current) step.setAttribute('aria-current','step'); else step.removeAttribute('aria-current');
      step.classList.toggle('is-complete', sequence.indexOf(step.dataset.flowStep) >= 0 && sequence.indexOf(step.dataset.flowStep) < sequence.indexOf(flowState));
      step.style.opacity = !needsApproval() && step.dataset.flowStep === 'review' ? '.35' : '1';
    });
    screen.querySelectorAll('[data-flow-total]').forEach(node => { node.textContent = `${new Intl.NumberFormat('ru-RU').format(Number(amount.value))} ₽`; });
    find('[data-flow-spec]').textContent = `state: ${flowState} · approval: ${needsApproval()} · valid: ${valid}`;
    const focusInPane = flowStage.contains(document.activeElement);
    switchPane(flowStage, flowState, transition);
    if (focusInPane && flowState !== 'draft') flowAction.focus({ preventScroll:true });
  }
  function resetFlow() { flowState = 'draft'; amount.value = '75000'; renderFlow(); flowFeedback.textContent = 'Новая заявка. Измените сумму для другого маршрута'; }
  amount.addEventListener('input', () => { renderFlow(false); flowFeedback.textContent = amount.value && amount.validity.valid ? (needsApproval() ? 'Заявка потребует согласования' : 'Заявка отправится сразу в работу') : 'Для отправки нужна корректная сумма'; });
  find('[data-flow-form]').addEventListener('submit', event => {
    event.preventDefault();
    if (flowState === 'approved') { resetFlow(); return; }
    if (!amount.value || !amount.validity.valid) return;
    flowState = flowState === 'draft' && needsApproval() ? 'review' : 'approved'; renderFlow();
    flowFeedback.textContent = flowState === 'review' ? 'Заявка на согласовании' : 'Заявка готова к работе';
  });
  find('[data-flow-reset]').addEventListener('click', resetFlow);
  renderFlow(false);
})();
