Why sell with us (homepage) + /refer-a-friend. Edit template.js, then `python3 gen.py <top-ideas/block.js>` builds block.js.
Append block.js to the main Worker after renaming the last `export default Object.assign({}, ...` to `const RF_PREV = Object.assign({}, ...`.
Check: `node preview.mjs <out folder>`. Off: RF_ON / RF_REFER = false. Reward: RF_AMT.
