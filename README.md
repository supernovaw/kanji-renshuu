# kanji-renshuu (Kanji Practice)

This is a simple web application for practicing kanji.
It includes a set of 2,136 of them (kyouiku + jouyou kanji).

## KanjiVG

This application uses a KanjiVG dataset because it needs the strokes
breakdown of each character and the strokes' coordinates, which KanjiVG
provides. The KanjiVG dataset is provided in a single file:
`/static/kanjivg/jouyou.json`. It is a derivative of the KanjiVG
project that only contains the SVG paths along with each path's length
computed from each path. The JSON file only includes a set of 2,136 kanji
(the jouyou kanji set). The JSON dataset is a separate work from this
GPL-licensed application.

KanjiVG by Ulrich Apel is licensed under CC-BY-SA 3.0 and its license is
provided as-is in `/static/kanjivg/COPYING`. Its homepage is
https://kanjivg.tagaini.net/ and its repo is
https://github.com/KanjiVG/kanjivg.


## KANJIDIC

This application uses a dataset derived from the KANJIDIC project which
includes the readings and meanings of kanji (the 2,136 jouyou kanji).
The dataset is in a single file: `/static/kanjidic/jouyou.json`.
It is based off http://www.edrdg.org/kanjidic/kanjidic2.xml.gz.
The JSON dataset is a separate work from this GPL-licenced application.

KANJIDIC by EDRDG of Monash University is licenced under
[CC-BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
The project's homepage is https://www.edrdg.org/wiki/KANJIDIC_Project.html.
