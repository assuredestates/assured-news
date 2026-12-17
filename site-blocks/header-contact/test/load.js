// Load the block and return its functions (for tests).
const fs = require('fs');
module.exports = function load(file) {
  const src = fs.readFileSync(file, 'utf8');
  return new Function(src + '\nreturn { hdr4, H4_NAV_NEW, H4_MM_NEW, H4_CONTACT_MAIN, h4Esc, H4_NAV_OLD_START, H4_MM_OLD_START };')();
};
