---
title: Keep a Recipe Current
description: Let new versions be added to a recipe or helper automatically.
---

A template lists the versions it can build, and a helper's `#SLOT:` lists the overlays to choose from. An `#AUTOUPDATE:` line says where new versions are announced, such as a GitHub project or a Conda package. Every day, cnt looks there and adds what is new.

## Add the Line

[Update Source Versions](https://docs.condatainer.org/advanced/update_versions/) teaches how to write the line. Start from what is closest to yours:

| New versions come from | Start from |
|---|---|
| Releases on GitHub | [`code-server-template`](https://github.com/condatainer/cnt/blob/main/recipes/code-server-template) |
| An npm package | [`claude-code-template`](https://github.com/condatainer/cnt/blob/main/recipes/claude-code-template) |
| A web page or download folder | [`grch38/gtf-gencode-template`](https://github.com/condatainer/cnt/blob/main/recipes/grch38/gtf-gencode-template) |
| Tags of a Docker image | [`ubuntu24/r-template.def`](https://github.com/condatainer/cnt/blob/main/recipes/ubuntu24/r-template.def) |
| A Conda package, and other recipes in cnt | [`grch38/star-gencode-template`](https://github.com/condatainer/cnt/blob/main/recipes/grch38/star-gencode-template) |
| A Conda package, for a helper's slot | [`igv`](https://github.com/condatainer/cnt/blob/main/helpers/igv) |

- A recipe made with `source draft` already has the line.
- Set `min=` to the oldest version you want listed.
- When the recipe has `#VAR:` lines, end the newest one [at a version you have checked](https://docs.condatainer.org/advanced/custom_recipe/#var).

## Try It

Run this in the `cnt` folder, with the path of your recipe or helper:

```bash
condatainer source update --dry-run recipes/my-tool-template
```

It looks up the versions and shows what would change, without writing it.

## The Daily Update

The update runs every day at 03:00 UTC, as the [Auto-update Recipes](https://github.com/condatainer/cnt/actions/workflows/autoupdate.yml) workflow on GitHub:

1. It writes the new versions into the recipes and helpers.
2. It checks them, and updates the index that `condatainer avail` reads.
3. It commits the result straight to cnt, with no pull request.
4. When an operating system recipe changed, it starts the build of the new images.

A line that fails keeps its recipe as it is, and the others are still updated.

## When an Update Fails

- Failures are listed in one issue, [Auto-update failures](https://github.com/condatainer/cnt/issues?q=label%3Aautoupdate). It is rewritten on every run, and closes by itself when nothing fails.
- The page of each run shows what was updated and what failed.

[What changes in a list](https://docs.condatainer.org/advanced/update_versions/#what-changes-in-a-list) says which changes are refused and how to proceed. Fix the line, try it as above, and open a pull request.

## Bioconductor Versions for RStudio

The `rstudio-server` helper offers an R script, [`p3m-repos.R`](https://github.com/condatainer/cnt/blob/main/assets/helpers/rstudio-server/p3m-repos.R), that sets where R packages are downloaded from. The script holds two tables of Bioconductor releases: the R version each one needs, and the date of the package snapshot that fits it.

The daily update rewrites both tables with `scripts/autoupdate/helpers_p3m_repos.py`. Leave the lines between `BEGIN generated` and `END generated` to it, and edit the rest of the file by hand.
