# repolapse-gallery

A showcase of Git histories replayed with [repolapse](https://github.com/ctaverna/repolapse).

Each entry is a JSON file in `gallery/`, made with `repolapse export --json`. The web player reads
the file and plays the city. Nothing here is a service: it is a folder of files, a page and a few
checks.

The catalog page is `index.html`: a list of entries and the
[web player](https://ctaverna.github.io/repolapse/play/) embedded in the page. `gallery/index.json`
is made by `node scripts/build-index.mjs`; run it after adding or changing a file.

## What an entry must follow

- The source repository is public, and its URL is in the file.
- No email addresses, ever. The export does not write them.
- Author names and file paths are kept as they are for public repositories. `--anonymize` replaces
  them, for histories you prefer not to show.
- A file is at most about 2 MB.

## Adding an entry

Open a pull request that adds one file to `gallery/`. A check validates the format, the size and
that the source repository is public. A maintainer picks what is shown.

## Removal

See [TAKEDOWN.md](TAKEDOWN.md).

## License

[MIT](LICENSE).
