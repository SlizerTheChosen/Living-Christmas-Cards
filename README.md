# The Living Christmas Cards

![The deck, pegged up in the room](cover.jpg)

**[Open the cards](https://slizerthechosen.github.io/Living-Christmas-Cards/)** or watch the [57-second trailer](trailer/Living%20Christmas%20Cards%20trailer.mp4).

Twenty-four Christmas cards, and every one of them is awake. Wipe the frost off Jack Frost, steal a biscuit from Mrs. Claus, boop Blitzen on the nose, strike the last match, turn Krampus over. One of the cards is you.

The pictures and the 3D shapes were made with [Voyager](https://voyager.so). Everything that moves is code.

## Run it

It is a plain website with nothing to build. Any small web server will do.

```
cd docs
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` straight from the folder will not work, because browsers block it from loading the cards that way.

## The deck

| | | | |
|---|---|---|---|
| Jack Frost | Frau Holle | The Snow Queen | You |
| Krampus | The Nutcracker | The Mouse King | La Befana |
| Grýla | The Snowman | The Yule Cat | The Yule Lad |
| The Mari Lwyd | The Gingerbread Man | Ebenezer Scrooge | Marley's Ghost |
| Christmas Past | Christmas Present | Christmas Yet to Come | The Elf |
| The Little Match Girl | Blitzen | Mrs. Claus | Santa Claus |

Each card has several sides. Tap it, drag it, wipe it or tilt it, and use "Turn over" for the next side.

The You card uses your camera or a photo. The picture stays in your browser and is never sent anywhere.

## How one card is made

The whole deck uses 50 Voyager images and 24 Voyager 3D models. That is 24 character pictures, one 3D model from each of them, 24 painted worlds, and 2 paintings of the room. Scrooge has two pictures and two models, because he changes. The You card has a world and no character, because that is you.

1. **A picture.** Voyager makes the character on a plain grey background, and a separate painting of the world behind them.
2. **A 3D shape.** Voyager runs the character through TRELLIS.2 Turbo and gives back a 3D model.
3. **The two are joined.** `studio/matte.py` cuts the character out, and `studio/prep_card.py` lines the model up with the picture, so the finished card keeps every hair and stitch of the picture and gets its depth from the model.
4. **A border.** `studio/frames.py` draws the gold foil border, its motifs, the numeral and the lettering. No two cards share a border.
5. **Code wakes it up.** `docs/engine.js` turns the head, moves the eyes, closes the lids and lets the character lean out over the border. Each card has its own few dozen lines for what it does and how it sounds.

Every sound the cards make is made in code as it plays. The only sound file is the music box on the wall, written by `trailer/carol.py`.

## What is where

| Folder | What it holds |
|---|---|
| `docs/` | The finished website. Upload this folder to put it online |
| `docs/engine.js`, `shaders.js`, `sound.js`, `kit.js` | The parts every card shares |
| `docs/cards*.js` | What each card does |
| `docs/assets/j/` | One packed file per card |
| `studio/` | The scripts that turn pictures and 3D models into cards |
| `studio/cards/` | The original picture, painted world and 3D model for each card |
| `studio/tests/` | The checks: every side, tilted and tapped, looking for errors and clipping |
| `trailer/` | The code that draws the trailer and plays its music |

## Working on it

`npm install` gets the fonts and the browser driver. `pip install -r studio/requirements.txt` gets the Python side. `studio/matte.py` also needs the ISNet background-removal model saved as `studio/isnet.onnx`, which is not included here. The scripts write into `studio/app/assets` and `studio/dist`; copy `studio/dist/j/<card>.json` into `docs/assets/j/` when a card is ready.

For the trailer, run `trailer/get_instruments.sh` inside `trailer/` for the instruments, then `music.py`. `bash studio/tests/serve.sh` from the top folder starts the server that `trailer/film.mjs` films from.

See [CREDITS.md](CREDITS.md) for the fonts, code and music used.
