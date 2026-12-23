"""Audit all sections, six capabilities and four process steps on phones.

Usage: python tools/mobile-audit.py PORT OUTDIR [--devices 410x780]
MOBILE_AUDIT_DEVICES also accepts comma-separated device names or dimensions.
Screenshots and report.json include every settled gallery state. The default
matrix retains the original ten devices and adds the short Android viewport.
"""
import argparse
import asyncio
import json
import os
import sys
from pathlib import Path

from playwright.async_api import async_playwright

DEVICES = [
    ('android-360x780', 360, 780, None),
    ('android-small-360x640', 360, 640, None),
    ('iphone-se-375x667', 375, 667, None),
    ('iphone-mini-375x812', 375, 812, None),
    ('iphone-14-390x844', 390, 844, None),
    ('iphone-in-app-390x664', 390, 664, None),
    ('iphone-15-393x852', 393, 852, None),
    ('pixel-412x915', 412, 915, None),
    ('pro-max-430x932', 430, 932, None),
    ('notch-sim-390x844', 390, 844, 50),
    ('android-toolbar-410x780', 410, 780, None),
]

AUDIT_JS = r"""
() => {
  const H=innerHeight,W=innerWidth,tolerance=2;
  const rect=e=>e.getBoundingClientRect();
  const box=r=>[r.left,r.top,r.right,r.bottom].map(Math.round);
  const rendered=e=>{
    if(!e?.isConnected)return false;
    for(let n=e;n&&n!==document.documentElement;n=n.parentElement){const cs=getComputedStyle(n);if(cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity)<.05)return false;}
    const r=rect(e);return r.width>1&&r.height>1;
  };
  // Compare actual clipped text areas, not transparent carousel slots.
  const clip=e=>{
    const r=rect(e),out={left:Math.max(0,r.left),top:Math.max(0,r.top),right:Math.min(W,r.right),bottom:Math.min(H,r.bottom)};
    for(let n=e.parentElement;n&&n!==document.body;n=n.parentElement){
      const cs=getComputedStyle(n),p=rect(n);
      if(/hidden|auto|scroll|clip/.test(cs.overflowX)){out.left=Math.max(out.left,p.left);out.right=Math.min(out.right,p.right);}
      if(/hidden|auto|scroll|clip/.test(cs.overflowY)){out.top=Math.max(out.top,p.top);out.bottom=Math.min(out.bottom,p.bottom);}
    }return out;
  };
  const shown=e=>{if(!rendered(e))return false;const c=clip(e);return c.right-c.left>1&&c.bottom-c.top>1;};
  const scrollParent=e=>{
    for(let n=e.parentElement;n&&n!==document.body;n=n.parentElement){const cs=getComputedStyle(n);if(/auto|scroll/.test(cs.overflowY)&&n.scrollHeight>n.clientHeight+1)return n;}return null;
  };
  const label=e=>e.textContent?.trim().replace(/\s+/g,' ').slice(0,36)||e.getAttribute('data-company')||e.className||e.tagName;
  const issues=[],geometry={};
  const header=document.querySelector('.site-header'),dots=document.querySelector('.section-dots'),hr=rect(header);
  const dotSpans=[...dots.querySelectorAll('button > span,button[aria-current] .section-progress-ring')].filter(rendered).map(rect);
  const dotsVisualTop=Math.min(...dotSpans.map(r=>r.top)),dotsVisualBottom=Math.max(...dotSpans.map(r=>r.bottom));
  const nav=window.portfolioNavigationSnapshot?.(),activeId=nav?.id||dots.querySelector('[aria-current]')?.dataset.screen;
  const sec=document.getElementById(activeId)||document.querySelector('.portfolio-screen.is-visible,.projects-screen.is-visible')||document.querySelector('.hero');
  const id=sec.id||sec.className.split(' ')[0];
  if(dotsVisualTop<hr.bottom+2)issues.push(`dots under header: ${Math.round(dotsVisualTop)} < ${Math.round(hr.bottom)}`);
  const first=id==='hero'?sec.querySelector('#system-selector'):sec.querySelector('h2,h1,.web-preview-eyebrow'),lead=sec.querySelector('.web-preview-eyebrow')||first;
  if(lead&&shown(lead)&&rect(lead).top<dotsVisualBottom+4)issues.push(`content touches dots: ${label(lead)}`);
  if(document.documentElement.scrollWidth>W+1)issues.push(`page scrolls sideways: ${document.documentElement.scrollWidth} > ${W}`);
  const decorative=e=>!!e.closest('.cap-demo,.process-tile,.web-preview-art,.project-cover,.source-cover,.system-scene,.illustration,.hero-scene,[aria-hidden="true"] .tile,.sphere-tether-lines');
  const texts=[...sec.querySelectorAll('*')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&shown(e)&&!decorative(e));
  for(const e of texts){
    const r=rect(e),c=clip(e),cs=getComputedStyle(e);
    if((r.left< -1||r.right>W+1)&&c.right-c.left>=r.width-1)issues.push(`off-screen sideways: "${label(e)}"`);
    if(parseFloat(cs.fontSize)<10.5)issues.push(`tiny text ${cs.fontSize}: "${label(e)}"`);
    if(c.top<hr.bottom-2&&c.bottom>hr.top+2)issues.push(`text under header: "${label(e)}"`);
  }
  for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){
    const a=texts[i],b=texts[j];if(a.contains(b)||b.contains(a))continue;const ra=clip(a),rb=clip(b);
    if(Math.min(ra.right,rb.right)-Math.max(ra.left,rb.left)>4&&Math.min(ra.bottom,rb.bottom)-Math.max(ra.top,rb.top)>4)issues.push(`text overlap: "${label(a)}" x "${label(b)}"`);
  }
  for(const e of [...sec.querySelectorAll('a,button')].filter(shown)){
    // A next-project teaser is clipped on purpose and becomes reachable as the
    // presentation scrolls; its outer link is not a cropped standalone control.
    if(e.matches('.project-card')&&e.closest('.projects-viewport'))continue;
    if(rect(e).bottom>H+1&&!decorative(e)&&!scrollParent(e))issues.push(`control cut off below: "${label(e)}"`);
  }
  // Explicit content assertions still run if a required element is wholly off-screen.
  const requireBox=(e,name,{readable=false,allowScroll=false}={})=>{
    if(!e||!rendered(e)){issues.push(`required content hidden: ${name}`);return;}
    const r=rect(e),c=clip(e);geometry[name]=box(r);const parent=allowScroll?scrollParent(e):null;
    if(parent&&rendered(parent)&&rect(parent).top>=hr.bottom-1&&rect(parent).bottom<=H+1)return;
    if(r.left< -tolerance||r.right>W+tolerance||r.top< -tolerance||r.bottom>H+tolerance)issues.push(`required content off-screen: ${name} [${box(r)}]`);
    if(c.right-c.left<r.width-tolerance||c.bottom-c.top<r.height-tolerance)issues.push(`required content clipped: ${name}`);
    if(readable&&r.top<hr.bottom-1)issues.push(`required content under header: ${name}`);
  };
  if(id==='capabilities'){
    requireBox(sec.querySelector('.cap-runway-index'),'cap tabs',{readable:true});
    requireBox(sec.querySelector('.cap-runway-item.is-current .cap-demo'),'current cap card',{readable:true});
    requireBox(sec.querySelector('.cap-runway-context'),'cap description container',{readable:true});
    requireBox(sec.querySelector('[data-cap-title]'),'cap description heading',{readable:true,allowScroll:true});
    requireBox(sec.querySelector('[data-cap-description]'),'cap description text',{readable:true,allowScroll:true});
    const state=window.capabilitiesRunwaySnapshot?.();if(state&&state.interactive!==1)issues.push(`cap interactive cards: ${state.interactive} != 1`);
  }
  if(id==='process'){
    const stop=sec.querySelector('.process-stop.is-current');
    requireBox(stop?.querySelector('.process-tile'),'current process card');
    requireBox(stop?.querySelector('.process-step-copy h3'),'process step heading',{readable:true});
    requireBox(stop?.querySelector('.process-step-copy p'),'process step description',{readable:true,allowScroll:true});
    requireBox(sec.querySelector('.process-step-nav'),'process step navigation',{readable:true});
  }
  if(id==='web-preview'){
    requireBox(sec.querySelector('.web-preview-browser'),'browser mockup');
    requireBox(sec.querySelector('.web-preview-phone'),'phone mockup');
  }
  if(id==='about'||id==='contacts'){
    const selector=id==='about'?'.sphere-company-tethers .sphere-tether-motion':'.sphere-contact-tethers .sphere-tether-motion';
    // Painted pill geometry excludes the larger transparent positioning slots.
    const pills=[...document.querySelectorAll(selector)].filter(rendered);
    pills.forEach((e,i)=>requireBox(e,`${id} pill ${i+1}`,{readable:true}));
    for(let i=0;i<pills.length;i++)for(let j=i+1;j<pills.length;j++){
      const a=rect(pills[i]),b=rect(pills[j]);if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)issues.push(`pill overlap: ${id} ${i+1} x ${j+1}`);
    }
    const stage=document.getElementById('stage');if(stage){geometry.stage=box(rect(stage));if(rect(stage).bottom<H-1)issues.push(`background stops above viewport: ${Math.round(rect(stage).bottom)} < ${H}`);}
    const glow=document.querySelector('.contact-gradient-glow');if(id==='contacts'&&rendered(glow)){geometry['contact glow']=box(rect(glow));if(rect(glow).bottom<H-1)issues.push(`contact gradient stops above viewport: ${Math.round(rect(glow).bottom)} < ${H}`);}
  }
  return {id,header:[Math.round(hr.top),Math.round(hr.bottom)],dots:[Math.round(dotsVisualTop),Math.round(dotsVisualBottom)],first:first?Math.round(rect(first).top):null,geometry,issues:[...new Set(issues)]};
}
"""


def arguments():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('port', type=int)
    parser.add_argument('outdir', type=Path)
    parser.add_argument('--devices', default=os.environ.get('MOBILE_AUDIT_DEVICES', ''),
                        help='Comma-separated device names or dimensions, e.g. 410x780,360x640')
    parser.add_argument('--dpr', type=float, default=2,
                        help='Screenshot pixel ratio (default 2; use 1 for lightweight review)')
    args = parser.parse_args()
    filters = [item.strip() for item in args.devices.split(',') if item.strip()]
    args.devices = [d for d in DEVICES if not filters or any(f == d[0] or f == f'{d[1]}x{d[2]}' for f in filters)]
    if not args.devices:
        parser.error('No matching device. Names: ' + ', '.join(d[0] for d in DEVICES))
    args.outdir.mkdir(parents=True, exist_ok=True)
    return args


async def settle(page, section, step=None):
    if step is None:
        await page.wait_for_timeout(2700 if section == 'about' else 2200)
    else:
        function = 'capabilitiesRunwaySnapshot' if section == 'capabilities' else 'processJourneySnapshot'
        await page.wait_for_function(
            '([name,step])=>{const s=window[name]?.();return s?.active&&!s.animating&&s.settledStep===step}',
            arg=[function, step], timeout=10000)
        await page.wait_for_timeout(150)
    await page.evaluate('()=>document.fonts.ready')


async def main(args):
    report = {}
    async with async_playwright() as p:
        browser = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        for name, width, height, inset in args.devices:
            ctx = await browser.new_context(viewport={'width': width, 'height': height},
                                            is_mobile=True, has_touch=True, device_scale_factor=args.dpr)
            if inset:
                await ctx.add_init_script(f"new MutationObserver((m,o)=>{{if(document.head){{const s=document.createElement('style');s.textContent=':root{{--m-header-top:{inset}px !important}}';document.head.append(s);o.disconnect()}}}}).observe(document,{{childList:true,subtree:true}})")
            page = await ctx.new_page()
            errors, console_errors, request_failures, http_errors, rows = [], [], [], [], []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('console', lambda message: console_errors.append(message.text) if message.type == 'error' else None)
            page.on('requestfailed', lambda request: request_failures.append({'url': request.url, 'failure': request.failure}))
            page.on('response', lambda response: http_errors.append({'url': response.url, 'status': response.status}) if response.status >= 400 else None)
            try:
                await page.goto(f'http://127.0.0.1:{args.port}/index.html', wait_until='load')
                await page.wait_for_function("['complete','skipped'].includes(document.documentElement.dataset.siteLoader)", timeout=20000)
                await page.wait_for_timeout(1200)
                screens = await page.locator('.section-dots button[data-screen]').evaluate_all('(buttons)=>buttons.map(b=>b.dataset.screen)')

                async def capture(filename, state):
                    result = await page.evaluate(AUDIT_JS)
                    result['state'], result['screenshot'] = state, filename
                    await page.screenshot(path=str(args.outdir / filename), animations='disabled')
                    rows.append(result)
                    print(f"  {result['id']:14} {state:10} " + ('OK' if not result['issues'] else '; '.join(result['issues'][:6])), flush=True)

                print(name, flush=True)
                for number, screen in enumerate(screens, 1):
                    await page.locator(f'.section-dots button[data-screen="{screen}"]').evaluate('(button)=>button.click()')
                    await settle(page, screen)
                    state = 'cap-01' if screen == 'capabilities' else 'process-01' if screen == 'process' else 'entry'
                    await capture(f'{name}-{number}.png', state)
                    selector = '[data-cap-index]' if screen == 'capabilities' else '[data-process-step]' if screen == 'process' else None
                    if selector:
                        buttons = page.locator(f'#{screen} {selector}')
                        for step in range(1, await buttons.count()):
                            await buttons.nth(step).evaluate('(button)=>button.click()')
                            await settle(page, screen, step)
                            state = f'cap-{step+1:02}' if screen == 'capabilities' else f'process-{step+1:02}'
                            await capture(f'{name}-{number}-{state}.png', state)
            except Exception as error:
                errors.append(f'audit interrupted: {error}')
                print(f'  FAILED: {error}', flush=True)
            report[name] = {'viewport': [width, height], 'deviceScaleFactor': args.dpr, 'safeAreaTopSimulation': inset,
                            'errors': list(dict.fromkeys(errors)), 'consoleErrors': list(dict.fromkeys(console_errors)),
                            'requestFailures': request_failures, 'httpErrors': http_errors, 'sections': rows}
            (args.outdir / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf8')
            print(f'  {len(rows)} screenshots; page errors {len(errors)}, console errors {len(console_errors)}, failed requests {len(request_failures)}', flush=True)
            await ctx.close()
        await browser.close()
    count = sum(len(row['issues']) for device in report.values() for row in device['sections'])
    print(f'Report: {args.outdir / "report.json"}; layout findings: {count}', flush=True)


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf8')
    asyncio.run(main(arguments()))
