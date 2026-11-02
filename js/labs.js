// The list of every CyberQuest lab. Each file in js/labs/ adds itself to it.
// A lab is a hands-on tool students can try. Everything happens in the browser:
// nothing a student types is ever sent anywhere or saved.
//
// HOW TO ADD A LAB
//
// 1. Copy js/labs/password-strength.js to js/labs/<new-id>.js and change it.
// 2. In index.html, add this line after js/labs.js and before js/question-types.js:
//      <script src="js/labs/<new-id>.js" defer></script>
//    The order of these script tags is the order of the lab cards on the front page.
//
// That's it - the front page and the lab screen pick up the new lab automatically.
//
// LAB FORMAT
//
//   id        unique, lowercase letters and hyphens. Its link is index.html#lab-<id>
//   icon      the name of its own line drawing in js/glyphs.js, e.g. "vault-dial"
//   scene     (optional) a small moving picture for the card, from js/card-scenes.js, e.g. "cipher"
//   title     the lab's name
//   summary   one short line for the card
//   intro     1-2 sentences shown above the lab
//   setup     a function setup(container) that builds the lab inside container.
//             Use textContent and createElement only (never innerHTML), and never send,
//             fetch or save anything the student types.

const LABS = [];
