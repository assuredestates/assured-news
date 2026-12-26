# Consultation video (main Worker block, CV_)

Adds Thanby's 15-second consultation clip (silent, loops, plays by itself, inline on iPhone) to /sell, in the
"What happens next" section beside the three steps. The video loads only when the visitor scrolls near it, pauses
off screen, and stays still for visitors who ask for less motion. No caption.

Files: `site-media/consultation/` (desktop MP4 937 KB, WebM 865 KB, phone MP4 560 KB, poster JPG), served by the
block from `/_cv/<first 7 of CV_SHA>/<file>` (fetched from raw GitHub at the full commit sha, edge-cached 30 days).

Wiring: the block above ends with `export default X;` -> change that line to `const CV_INNER_PREV = X;`, then paste
`block.js` after it (it holds the only `export default`). Off switch: `CV_ON = false`.
