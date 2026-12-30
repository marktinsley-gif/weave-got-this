# Weave Got This

A dog agility card race for one to six people, in development. Choose a breed, build a deck of cards and race a season of
courses, from a ready-made set or your own choice. Computer dogs fill the empty places.

Plain HTML, CSS and JavaScript with no build step: GitHub Pages serves the repository as it is. Run it locally with any web
server, such as `python3 -m http.server`.

| File | What it does |
| --- | --- |
| `engine.js` | The rules, numbers, breeds, courses, sets of courses and computer dogs |
| `flow.js` | Whose go it is, who is buying, and what each player may see |
| `table.js`, `net.js` | Playing with friends |
| `index.html`, `game.css` | The pages |
| `course.js`, `cards.js`, `art.js`, `scene.js` | Drawing the course, cards and pictures |
| `rules.js`, `rules.css` | The written rules. Change the words here when a rule changes |
| `tour.js` | Tips during a new player's first race |
| `update.js` | Loads a new release by itself, only on the start page |
| `picture.js` | Pictures to share: an invitation to a table, and the final standings |
| `install.js` | The Install button on the start page, and the steps for each device |
| `sim.mjs` | Test seasons between computer dogs: `node sim.mjs dogs 200`, or `node sim.mjs dogs 200 '{}' speed` for another set of courses |

One player hosts, and sends friends a link or a five-character code. The host's device runs the game and sends each player only
their own hand. Devices connect directly with [PeerJS](https://peerjs.com), whose free public server only introduces them. Some
strict networks, such as work or school Wi-Fi, block these connections. If a change means old and new versions can't play
together, raise `VERSION` in `table.js`.

`vendor/peerjs.min.js` is PeerJS 1.5.5 (MIT licence, see `vendor/peerjs-LICENSE`).
