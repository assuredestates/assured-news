// ---- Facts fix, round 6: /fees always shows the full "Fee questions" list (23 December 2026) ----
// A script on /fees swaps the old 5 questions for the full 8 once and then stops. On about half of loads the page's own
// code draws the old list again afterwards. It now keeps looking for the whole 12 seconds. Once the full list is in,
// there is no old list to find, so nothing is swapped twice.
// UNDO: delete this file. Not needed once /fees is rebuilt as an ordinary page.
ffAddPage("/fees", [[/if\(run\(\)\|\|\+\+n>80\)clearInterval\(t\);\},150\);\n\}\)\(\);/g, "run();if(++n>80)clearInterval(t);},150);\n})();"]]);
