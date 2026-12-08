# 러브 하이포시스 · reader

A private Korean reading app for _The Love Hypothesis_, presented as Olive's lab notebook.
Built to `reader_design_plan.md` and `tech_stack_plan.md` in the OneDrive project folder.

## Run

```sh
npm install
npm run dev          # http://localhost:5173
npm run build        # static site in dist/ (works offline as a PWA)
npm test             # validates all 25 chapter files
```

## Content

`npm run data` rebuilds `public/chapters/*.json` and `public/img/*.webp` from
`~/OneDrive/Desktop/LoveHypothesis` (`korean_book/`, `english book/`, `reader_data/message_tags.json`).
Pass a different folder as an argument if it moves. Opener images and captions are chosen in
`scripts/build_chapters.py` (`IMAGES`, `CAPTIONS`, `INLINE`).

## Screens

`#/` cover · `#/toc` 실험 목록 · `#/ch/NN` chapter (`?p=p042` jumps to a paragraph) · `#/notes` 실험 노트

## Keys

`←` `→` previous/next chapter · `T` contents · `B` bookmark · `Esc` close

## Privacy

Contains the full book text. Run locally or host behind a login (e.g. Cloudflare Access); never on a public URL.

URL: https://love-hypothesis.netlify.app/
