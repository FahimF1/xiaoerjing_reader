# Xiao'erjing reader

**Working prototype.** **[Try the reader](https://fahimf1.github.io/xiaoerjing_reader/)** · **[See how it works](https://fahimf1.github.io/xiaoerjing_reader/explainer.html)**

Xiao'erjing (小儿经) is Chinese written in Arabic letters, used by the Hui and other Muslims of China. This reads a page of it and types out the sounds as pinyin without tones. It does not give Chinese characters, and it does not translate.

- `docs/index.html`: the reader. Picture in, sounds out. Works without internet
- `docs/explainer.html`: how it works, with an animated film in seven steps

Made by **Fahim Karim**, with assistance from Claude AI on the code and the typed answers.

**Never use the output as Quran text or as a translation.** The model learned from a Quran, and it makes mistakes, including mixing up names.

## First results

Four pages (16, 23, 29 and 36: 20 lines, 424 sounds) were kept out of training.

| Model | Trained on | Tested on | Sounds wrong |
|---|---|---|---|
| Round 1 | 60 lines | 10 lines | 13.8% |
| **Round 2** | 115 lines | 20 lines | **7.1%** |
| Round 2 inside the web page, from whole screenshots | 115 lines | same 20 lines | 6.4% |

Read these with care:

- Every page is from one book by one writer. Other handwriting has not been tested and will be worse.
- The answers were typed by an AI, using the Chinese line printed under each Xiao'erjing line as a guide. No Xiao'erjing expert has checked them.
- 18 of the 424 test sounds never appeared in training. They make up about half the misses.
- The book repeats many phrases, which makes the test easier than a new text would be.
- A "sound" here is one syllable, one Arabic or Persian word, or one verse number.

## How it works

1. Find the ruled lines of the page, level them, and cut out each Xiao'erjing line.
2. A small network reads each line from right to left and guesses the start and the end of every syllable.
3. A search keeps the likeliest reading, allowing only real Chinese syllables.

Words the writer borrows from Arabic or Persian, such as *az* where the Chinese line has 从, are shown in capitals.

## Files

- `model/xiaoerjing.json`: two small trained networks, plus counts of which sound follows which
- `train/`: cutting pages, training, choosing the reading, scoring
- `web/`: the two pages. `web/engine.js` is the whole reader in plain JavaScript

```bash
npm install @fontsource/alegreya @fontsource/scheherazade-new
pip install -r requirements.txt
python3 web/build.py node_modules NotoSerifCJK-Bold.ttc
```

## License and credit

- **Code:** MIT. Keep the copyright notice in every copy.
- **Model** (`model/xiaoerjing.json`): [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Free for non-commercial use, with credit. Details are in [`model/LICENSE.md`](model/LICENSE.md).
- **Commercial use of the model or of the reader page:** needs a separate license from Fahim Karim. Please [ask first](https://github.com/FahimF1/xiaoerjing_reader/issues).
- **Other people's work** keeps its own license. See [`THIRD_PARTY.md`](THIRD_PARTY.md).

If you publish something you read with this tool, please credit it:

> Read with the Xiao'erjing reader by Fahim Karim, github.com/FahimF1/xiaoerjing_reader

## Source

The pages are from Ma Zhenwu's 1995 Quran with Arabic, Xiao'erjing and Chinese text (古兰经, 宗教文化出版社), viewed at https://archive.org/details/20241115_20241115_1438. No scans and no typed text from the book are kept in this repository. The sample page is typed by us and is not from the book. This is an independent research project.

Can you read Xiao'erjing? [Open an issue](https://github.com/FahimF1/xiaoerjing_reader/issues). Checking even ten lines would help.
