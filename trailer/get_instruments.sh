# the sampled instruments the music uses (FluidR3 GM, MIT licensed, by way of midi-js-soundfonts)
mkdir -p sf; for i in brass_section celesta choir_aahs contrabass french_horn glockenspiel music_box orchestral_harp pizzicato_strings string_ensemble_1 taiko_drum timpani tremolo_strings tubular_bells; do
curl -fsSL -o sf/$i.js "https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/$i-mp3.js"; done
