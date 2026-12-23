// Adapt the six high-fidelity Figma contexts to small, layered portfolio covers.
// Screenshots are reference targets only; every cover is native HTML/CSS.
const fs = require('node:fs');
const path = require('node:path');
const manifests = { ...require('./assets.json'), ...require('./y00ts-assets.json') };
const assetRoot = path.join(__dirname, '../assets/figma');
const used = new Map();
function asset(group, name) {
  const item = manifests[group].find(entry => entry.name === name);
  if (!item) throw new Error(`Unknown asset ${group}/${name}`);
  const file = path.join(assetRoot, item.file);
  if (!fs.existsSync(file) || !fs.statSync(file).size) throw new Error(`Missing Figma asset: ${item.file}`);
  used.set(item.file, { ...item, group });
  return item;
}
function svg(group, name, width, extraClass = '') {
  const item = asset(group, name);
  const root = fs.readFileSync(path.join(assetRoot, item.file), 'utf8').match(/<svg\b[^>]*>/)[0];
  const naturalWidth = parseFloat(root.match(/\bwidth="([^"]+)"/)[1]);
  const naturalHeight = parseFloat(root.match(/\bheight="([^"]+)"/)[1]);
  const scale = width / naturalWidth;
  return `<span class="source-svg ${extraClass}" style="width:${width}px;height:${naturalHeight * scale}px"><img alt="" src="assets/figma/${item.file}" width="${naturalWidth}" height="${naturalHeight}" style="transform:scale(${scale})" data-source-asset="${group}/${name}"></span>`;
}
function photo(group, name, width, height, extraClass = '') {
  const item = asset(group, name);
  return `<img class="source-photo ${extraClass}" alt="" src="assets/figma/${item.file}" width="${width}" height="${height}" data-source-asset="${group}/${name}">`;
}
const U = (name, width = 18) => svg('unitess-back', name, width);
function unitessCover() {
  const amounts = [14, 9, 2, 3, 91];
  const rows = amounts.map((amount, index) => `<div class="unitess-data-row ${[1].includes(index) ? 'selected' : ''}"><span class="unitess-check">${[1].includes(index) ? U('imgCheck', 11) : ''}</span><span>${String(27 + index > 30 ? index - 3 : 27 + index).padStart(2,'0')}.${index > 3 ? '12' : '11'}.2024</span><span>1234-56789</span><span>${amount}</span><span>${index % 3 === 2 ? 'Не оплачено' : 'Оплачено'}</span><span>ЗАО «ИНВЕСТ»</span><span class="unitess-progress"><i></i><small>45%</small></span></div>`).join('');
  return `<div class="project-cover project-cover-erp source-cover unitess-cover" role="img" aria-label="Unitess: исходный экран заявок и вынесенные вперёд графики дашборда"><div class="source-composition" aria-hidden="true">
    <div class="unitess-screen source-layer-back" data-figma-node="12886:10960"><aside>${['imgLeftIcon','imgDisk','imgWritelist','imgAutomatization','imgInfolist'].map((name,i)=>`<span class="${i===0?'active':''}">${U(name,20)}</span>`).join('')}</aside><div class="unitess-workspace"><strong>Заявки</strong><div class="unitess-toolbar"><span>${U('imgSearch',14)} Поиск</span><b>${U('imgFilter',14)}</b>${U('imgAngleDown',12)}</div><div class="unitess-data-table"><div class="unitess-data-head"><span class="unitess-check"></span><span>Дата регистрации</span><span>Заявление-квитанция</span><span>Количество СИ</span><span>Статус оплаты</span><span>Заказчик</span><span>Прогресс выполнения</span></div>${rows}</div><div class="unitess-selection"><span>Выбрано 1</span><b>${U('imgFile',13)} Создать документ о МО</b><b>${U('imgDesktop',13)} Выполнить в АРМ</b>${U('imgTimes',13)}</div><div class="unitess-pagination"><span>Всего <b>450</b> заявок</span><span>${U('imgAngleLeft',12)} ${U('imgAngleRight',12)} <i>20 ${U('imgChevronDown',10)}</i></span></div></div></div>
    <div class="unitess-chart-card unitess-line-card source-layer-front" data-figma-node="12886:12855"><div class="unitess-chart-title"><span>Все ${svg('unitess-front','imgArrowUpRightAndArrowDownLeftFromCenter',12)}</span><small>Группировать <i></i></small></div><div class="unitess-chart-value"><b>587 654 321,50₽</b><span>+73 401 103,77₽ <em>15.2%</em></span></div><div class="unitess-line-plot"><div class="unitess-chart-axis"><span>150</span><span>100</span><span>50</span><span>0</span></div>${svg('unitess-front','imgGroup2607',400)}</div><div class="unitess-chart-timeline"><span>20.04.2025</span><span>31.04.2025</span><span>04.05.2025</span><span>15.05.2025</span><span>20.05.2025</span></div></div>
    <div class="unitess-chart-card unitess-donut-card source-layer-near" data-figma-node="12886:13055"><div class="unitess-chart-title">Лаборатории ${svg('unitess-front','imgArrowUpRightAndArrowDownLeftFromCenter',12)}</div><div class="unitess-donut-content">${svg('unitess-front','imgGroup2606',174)}<div>${['#22c55e','#f97316','#ef4444','#a855f7','#3b82f6','#0ea5e9'].slice(0,3).map((color,i)=>`<span><i style="background:${color}"></i> №44${i+1}<b>${[13,16,16,17,17,21][i]}%</b></span>`).join('')}</div></div></div>
  </div></div>`;
}
function axgridCover() {
  const A = (name, width=16) => svg('axgrid-back',name,width);
  const F = (name, width=16) => svg('axgrid-front',name,width);
  const gameColumns = [[['imgRectangle16','Neon Rush','Arcade'],['imgRectangle17','Cosmic Match','Puzzle'],['imgRectangle16','Retro Racer','Racing'],['imgRectangle18','Lucky Deck','Card'],['imgRectangle19','Chess Duel','Strategy']],[['imgRectangle18','Card Carnival','Card'],['imgRectangle19','Grandmaster','Strategy'],['imgRectangle21','Arcade Legends','Arcade'],['imgRectangle23','Night Circuit','Racing'],['imgRectangle24','VR Worlds','Adventure']]];
  const history = [['imgRectangle14','Squad Up','Meet your next squad'],['imgRectangle15','Log Off','Take a break and make time'],['imgRectangle25','New Paths','Explore mountain trails'],['imgRectangle26','Cozy Spaces','Create a calm space'],['imgRectangle27','After Dark','Slow down and enjoy']];
  return `<div class="project-cover project-cover-crm source-cover axgrid-cover" role="img" aria-label="AxGrid: исходный Home с играми и панель Account Tags на переднем плане"><div class="source-composition" aria-hidden="true"><div class="axgrid-screen source-layer-back" data-figma-node="12886:14839"><div class="ax-wallpaper">${A('imgGroup2',1150)}${A('imgGroup3',720)}${A('imgGroup4',850)}${A('imgGroup5',1250)}</div><div class="ax-topbar">${[['imgHomeIcon','Home'],['imgGroup38','Report'],['imgTillIcon','Tills'],['imgUserIcon12','Accounts'],['imgVector','Finance'],['imgVector1','Tools']].map(([icon,label],i)=>`<span class="${i===0?'active':''}">${A(icon,13)} ${label}</span>`).join('')}<em>Settings</em><i>M</i></div><div class="ax-home-panel"><div class="ax-games"><b class="ax-section-title">Announcements</b><div class="ax-announcement">${photo('axgrid-back','imgRectangle22',666,181,'ax-banner-background')}${photo('axgrid-back','imgFootballSoccerBallClipArtPng71',87,82,'ax-ball')}${photo('axgrid-back','imgFootballSoccerBallClipArtPng72',40,40,'ax-ball-small')}<b>New Big Game<span>Add now</span></b></div><div class="ax-banner-dots">${A('imgGroup27',42)}</div><div class="ax-game-columns">${gameColumns.map((column,i)=>`<div><b class="ax-section-title">${i?'Popular games':'New Games'} <small>Show all</small></b>${column.map(([img,title,genre])=>`<div class="ax-game-row">${photo('axgrid-back',img,81,48)}<span><b>${title}</b><small>Genre: ${genre}</small></span><em>+Add</em></div>`).join('')}</div>`).join('')}</div></div><div class="ax-history"><b class="ax-section-title">History</b>${history.map(([img,title,desc])=>`<div>${photo('axgrid-back',img,68,45)}<span><b>${title}<small>16 may</small></b><p>${desc}</p></span></div>`).join('')}</div></div></div>
    <div class="ax-tags-card source-layer-front" data-figma-node="12893:15941"><header><b>Account Tags edit <small>+ Create tag</small></b><span>${F('imgLevelIcon',14)} Level 1 ${F('imgLevelIcon1',14)} Level 2</span></header><div class="ax-tags-layout"><div class="ax-tags-column"><strong>Available tags</strong><div class="ax-tag-search">Search ${F('imgMagnifierIcon12',14)}</div><div class="ax-tag-list">${Array.from({length:7},(_,i)=>`<span style="--tag-edge:${['#ff32c9','#39e31d','#ffb73f','#b049ff'][i%4]}">Tag ${i+1}</span>`).join('')}</div></div><div class="ax-tags-arrows">${F('imgArrowIcon12',15)}${F('imgArrowIcon13',15)}</div><div class="ax-tags-column"><strong>Applied tags</strong><div class="ax-tag-search">Search ${F('imgMagnifierIcon12',14)}</div><div class="ax-tag-list">${Array.from({length:5},(_,i)=>`<span style="--tag-edge:${['#b049ff','#39e31d','#ffb73f','#b049ff','#ffb73f'][i]}">Tag ${i+1}</span>`).join('')}</div></div><div class="ax-account-settings"><strong>Account settings</strong><div><span>Account type <i>Admin ⌄</i></span><span>Email alerts <em class="off"></em></span><span>Language <i>English ⌄</i></span><span>Auto updates <em></em></span></div><footer><span>Cancel</span><b>Save</b></footer></div></div></div>
  </div></div>`;
}
function y00tsCover() {
  const Y = (name,width=20) => svg('y00ts-back',name,width);
  const C = (name,width=20) => svg('y00ts-front',name,width);
  const contribution = `<div class="y00ts-metric"><div class="y00ts-metric-heading">${C('imgPercentIcon',46)}<b>Your<br><em>contribution</em></b><span>›</span></div><strong>0.27 ${C('imgYourContribution',17)}</strong><div class="y00ts-metric-bottom"><b>$907.55</b><span>+3.33%</span></div></div>`;
  const royalty = `<div class="y00ts-metric"><div class="y00ts-metric-heading"><i class="y00ts-royalty-icon">${C('imgGroup9',21)}</i><b><em class="yellow">Current</em><br>royalty</b></div><strong>3.33%</strong><div class="y00ts-metric-bottom"><small>Level up date</small><small class="muted">30 June</small></div></div>`;
  const creators = `<div class="y00ts-metric y00ts-metric-creators"><div class="y00ts-metric-heading"><i class="y00ts-creators-icon">${C('imgGroup25',23.5)}</i><b>Creators</b><span>›</span></div><div class="y00ts-creators-body"><div class="y00ts-avatars">${photo('y00ts-front','img67242',56,56)}${photo('y00ts-front','img691',56,56)}${photo('y00ts-front','img2671',56,56)}</div><span class="y00ts-creators-gain">+5</span></div></div>`;
  return `<div class="project-cover project-cover-ds source-cover y00ts-cover" role="img" aria-label="Y00ts: дашборд отслеживания роялти и карусель показателей участников"><div class="source-composition" aria-hidden="true"><div class="y00ts-screen source-layer-back" data-figma-node="12893:16767">${photo('y00ts-back','imgImage22',960,620,'y00ts-wallpaper')}<div class="y00ts-topbar">${Y('imgY00TsSymbolBlack1',24)}<span>My y00ts</span><span>Explorer</span><span>Clubs</span><b>Royalties</b><span>Events</span><span>Brandkit</span><small>Sterax</small></div><div class="y00ts-welcome">Sterax<br><b>Welcome back</b><span>❸ <i></i> XP</span></div><div class="y00ts-layout"><aside>${[['imgOverview','Dashboard'],['imgVector','Earned'],['imgGroup4','Spend'],['imgGift','Your contribution']].map(([img,label],i)=>`<span class="${i===0?'active':''}">${Y(img,15)} ${label}</span>`).join('')}<span>Creators</span><span>Bounties</span><span>Profile</span></aside><div class="y00ts-main"><div class="y00ts-earned"><div class="y00ts-panel-title">${Y('imgEarnIcon',34)}<b>Royalties<br><em>earned</em></b><strong>36.7 ${Y('imgEthLogo',16)}</strong></div><div class="y00ts-earned-filter"><span>Filter</span><small>7 Days ⌄</small><i>Total</i><small>Earned</small><b>+35.4%</b></div><div class="y00ts-line-graph">${Y('imgGraphDivisions',450)}${Y('img',454)}${Y('imgPinLine',9)}</div><div class="y00ts-graph-dates"><span>11 June</span><span>13 June</span><span>15 June</span><b>16 June</b><span>17 June</span></div></div><div class="y00ts-spent"><div class="y00ts-panel-title"><i class="y00ts-spent-icon">${Y('imgGroup3',22)}</i><b>Royalties<br><em>spent</em></b></div><strong>7.54 ${Y('imgEthLogo',15)}</strong><div class="y00ts-spent-graph">${Y('imgGraphDivisions1',180)}${Y('imgStats',180)}</div><small>March　 April　 May　 June</small></div><div class="y00ts-bottom-summary"><span>Your contribution <b>0.27</b></span><span>Current royalty <b>3.33%</b></span><span>Creators <b>+5</b></span></div></div></div></div><div class="y00ts-carousel source-layer-front" data-figma-node="12893:17062"><div class="y00ts-carousel-rail">${[0,1].map(()=>`<div class="y00ts-carousel-set">${contribution}${royalty}${creators}</div>`).join('')}</div></div></div></div>`;
}
module.exports = function buildCovers(html) {
  const covers = [unitessCover(), axgridCover(), y00tsCover()];
  // Preview density: retain the source visual language, enlarge fewer elements.
  covers[0] = covers[0]
    .replace('<span>Заявление-квитанция</span>', '')
    .replaceAll('<span>1234-56789</span>', '')
    .replace('<span>Заказчик</span>', '')
    .replaceAll('<span>ЗАО «ИНВЕСТ»</span>', '')
    .replace('<span>150</span><span>100</span><span>50</span><span>0</span>', '<span>150</span><span>75</span><span>0</span>')
    .replace('<span>31.04.2025</span>', '')
    .replace('<span>15.05.2025</span>', '');
  const F = (name, width = 18) => svg('axgrid-front', name, width);
  const compactSettings = `<div class="ax-settings-card source-layer-front" data-figma-node="12893:15941"><strong>Account settings</strong><div class="ax-setting-row"><span>Account type</span><i>Admin <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m3 4.5 3 3 3-3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg></i></div><div class="ax-setting-row"><span>Email alerts</span><em class="off"></em></div><div class="ax-setting-row"><span>Auto updates</span><em></em></div></div>`;
  covers[1] = covers[1].replace(/<div class="ax-tags-card[\s\S]*?(?=\n  <\/div><\/div>)/, () => compactSettings);
  covers[1] = covers[1].replaceAll(/<div class="ax-game-row">[\s\S]*?<\/div>/g, (row, offset, source) => {
    const columnStart = source.lastIndexOf('<b class="ax-section-title">', offset);
    const preceding = source.slice(columnStart, offset).match(/class="ax-game-row"/g)?.length || 0;
    return preceding < 2 ? row : '';
  });
  // The duplicated lower summary is represented by the larger front carousel.
  covers[2] = covers[2].replace(/<div class="y00ts-bottom-summary">[\s\S]*?<\/div>/, '');
  // The source symbol has an oversized empty viewBox; use the supplied wordmark.
  covers[2] = covers[2].replace(svg('y00ts-back', 'imgY00TsSymbolBlack1', 24), '<img class="y00ts-header-logo" src="assets/brands/y00ts.svg" width="78" height="25.58" alt="">');
  ['imgOverview', 'imgVector', 'imgGroup4', 'imgGift'].forEach(name => {
    covers[2] = covers[2].replace(svg('y00ts-back', name, 15), svg('y00ts-back', name, 12));
  });
  ['erp','crm','ds'].forEach((name,index)=>{
    const pattern = new RegExp(`<div class="project-cover project-cover-${name}"[\\s\\S]*?</div>`);
    if (!pattern.test(html)) throw new Error(`Cover insertion slot missing: ${name}`);
    html = html.replace(pattern, () => covers[index] + '\n');
  });
  const visibleFiles = new Set([...covers.join('').matchAll(/src="assets\/figma\/([^"]+)"/g)].map(match => match[1]));
  fs.writeFileSync(path.join(__dirname, 'used-assets.json'), JSON.stringify([...used.values()].filter(item => visibleFiles.has(item.file)), null, 2));
  return html;
};
