// Scale explicit sizes, including font shorthands and container units, once.
// Inherited sizes inherit the already scaled value. Desktop factors stay at 1.
module.exports = function mobileType(css) {
  return css.replace(/(^|[;{}])(\s*)(font-size|font)(\s*:\s*)([^;{}]+)(?=[;}])/g,
    (declaration, boundary, space, property, colon, value) => {
      if (value.includes('--mobile-type-scale')) return declaration;
      const scaled = size => `max(var(--mobile-type-floor, 0px), calc(${size} * var(--mobile-type-scale, 1)))`;
      if (property === 'font-size') {
        const size = value.replace(/\s*!important\s*$/, '').trim();
        if (!/^(?:\d|\.|clamp\(|min\(|max\(|calc\()/i.test(size)) return declaration;
        const important = /!important\s*$/.test(value) ? ' !important' : '';
        return boundary + space + property + colon + scaled(size) + important;
      }
      // All authored shorthands use an absolute or container-relative size.
      // Keep family, weight and unitless line-height intact.
      const next = value.replace(/(^|\s)(\d*\.?\d+(?:px|cqw|vw|vh|rem))(?=[/\s]|$)/,
        (_, prefix, size) => prefix + scaled(size));
      return boundary + space + property + colon + next;
    });
};
