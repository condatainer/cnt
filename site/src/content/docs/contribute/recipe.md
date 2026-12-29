---
title: Add a Recipe
description: Add a tool, a data set or an operating system image to this collection.
---

A **recipe** is one file that tells CondaTainer how to build an **overlay**, a single file that holds a tool or a data set. This collection, **cnt**, is the default **recipe source**, the place CondaTainer looks recipes up. Once a recipe is in cnt, every CondaTainer user can install it by name.

This page covers what cnt asks of a recipe, from the first step to the pull request.

## Check That You Need One

A tool that is on the Conda channels `conda-forge` or `bioconda` gets no recipe. `condatainer create <package>` already installs it.

A recipe is for what Conda does not have:

- a tool that only its vendor distributes
- a version that Conda never packaged
- the tool built by Conda behaves differently
- data, such as a genome or an index
- an operating system image

## Set Up

Copy cnt to your own GitHub account, which is called a **fork**, and download it:

```bash
gh repo fork condatainer/cnt --clone
condatainer config source add dev ./cnt --first
cd cnt
```

- Without the `gh` command, press **Fork** on the [cnt page](https://github.com/condatainer/cnt), then `git clone` your fork.
- The second command adds your copy as a source named `dev`. CondaTainer reads the folder directly, so a recipe you save there is found at once.

## Name It

The kind of overlay sets the shape of its name:

| Kind | Name | Example |
|---|---|---|
| Tool | `<tool>/<version>` | `code-server/4.151.0` |
| Data | `<assembly>/<kind>/<source or tool>/...` | `grch38/gtf/gencode/47` |
| Operating system | `<distro>/<name>/<version>` | `ubuntu24/r/4.5.3` |

A recipe for one version is saved under `recipes/` at the overlay's name: `recipes/orad/2.7.0` builds `orad/2.7.0`.

A **template** is one recipe for many versions. Its `#TARGET:` header gives the overlay's name, with a placeholder such as `{{version}}` where the value goes. Its file name ends in `-template`, and only a template's does:

| Kind | File | `#TARGET:` |
|---|---|---|
| Tool | `recipes/code-server-template` | `code-server/{{version}}` |
| Data | `recipes/grch38/gtf-gencode-template` | `grch38/gtf/gencode/{{gencode_version}}` |
| Operating system | `recipes/ubuntu24/r-template.def` | `ubuntu24/r/{{version}}` |

- Write a template when the same steps build every version.
- Put every placeholder in `#TARGET:`, so each value gives a different name.
- An operating system recipe ends in `.def`.

## Write It

[Custom Build Recipe](https://docs.condatainer.org/advanced/custom_recipe/) teaches how to write a recipe. Start from what is closest to yours:

| To add | Start from |
|---|---|
| A tool | A draft, as below, or [`code-server-template`](https://github.com/condatainer/cnt/blob/main/recipes/code-server-template) |
| A data download | [`grch38/gtf-gencode-template`](https://github.com/condatainer/cnt/blob/main/recipes/grch38/gtf-gencode-template) |
| Data built from other data | [`grch38/star-gencode-template`](https://github.com/condatainer/cnt/blob/main/recipes/grch38/star-gencode-template) |
| An operating system image | [`ubuntu24/r-template.def`](https://github.com/condatainer/cnt/blob/main/recipes/ubuntu24/r-template.def) |

For a tool, `source draft` writes the first version from a project page or an npm package. Run it in the `cnt` folder:

```bash
condatainer source draft "https://github.com/<owner>/<project>"
```

- [Draft a Recipe](https://docs.condatainer.org/advanced/custom_source/#draft-a-recipe) explains its warnings and what to finish by hand.
- When the version decides something else, such as which Java the tool needs, use [`#VAR:`](https://docs.condatainer.org/advanced/custom_recipe/#var).
- To check the overlay at the end of the build, add a [`#TEST:`](https://docs.condatainer.org/advanced/custom_recipe/#test).

## Follow the Rules of cnt

**Description**
- Every recipe has a `#DESC:`. Start with what the overlay is, then its version.

**Tools the script uses**
- A data recipe names each one in a `#DEP:`. These are always there and need none: the shell and core utilities, `tar`, `gzip`, `pigz`, `bzip2`, `xz`, `unzip`, `curl` and `wget`.
- A tool or operating system recipe has no `#DEP:`. It installs everything it needs.

**Resources**
- A recipe that only downloads and unpacks has no `#NCPU:`, `#MEM:`, `#TIME:` or `#GPU:`.
- A recipe that computes something states its needs with those headers. Scheduler lines such as `#SBATCH` are not accepted.

**Files and variables**
- Use the same variable for the same kind of file, such as `GENOME_FASTA`, `TRANSCRIPT_FASTA` and `ANNOTATION_GTF`. The other names follow [the patterns for `#ENV:`](https://docs.condatainer.org/advanced/custom_recipe/#env).
- Keep the name a file has at its source, such as `gencode.v47.primary_assembly.annotation.gtf`.
- Store files uncompressed, since the overlay compresses them. Keep a format that is compressed by design, such as BAM, or bgzip with its index.

**License**
- Add `#REDISTRIBUTE: no` when the license does not let others share the software. Each user then builds the overlay from the vendor's download.

## Check It

Run these in the `cnt` folder:

```bash
condatainer source lint .
condatainer source format .
condatainer source update --check .
python3 scripts/validate_recipes.py
```

The first three check the headers and lay them out. See [Check a Source](https://docs.condatainer.org/advanced/custom_source/#check-a-source). The last one checks cnt's own rules, such as the `-template` name.

## Try It

Build the overlay from your copy of cnt, then run the tool. For a recipe named `my-tool`:

```bash
condatainer avail my-tool -s dev
condatainer create my-tool/1.0 -s dev -l user
condatainer exec -o my-tool/1.0 my-tool --version
```

- `-s dev` uses only the recipes in your copy.
- `-l user` keeps the overlay in your own folder, out of an install you share with others.
- After you change the recipe, build it again with `condatainer create -u my-tool/1.0 -s dev -l user`.

## Open a Pull Request

A **pull request** asks for your change to be added to cnt. Commit the recipe on a branch, push it to your fork and open one:

```bash
git switch -c add-my-tool
git add recipes/my-tool-template
git commit -m "feat: add my-tool"
git push -u origin add-my-tool
gh pr create
```

- Leave the `index/` folder out of the commit. It is written automatically after the merge.
- The checks above run on the pull request.
- After the merge, `condatainer avail` lists the recipe for everyone. An operating system image is also built and published, so users download it ready-made.

To have new versions added to a template automatically, see [Keep a Recipe Current](autoupdate.md).
