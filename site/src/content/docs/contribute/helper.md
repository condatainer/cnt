---
title: Add a Helper
description: Add a launcher for an interactive app to this collection.
---

A **helper** is a script that starts an interactive app, such as RStudio or VS Code, on a compute node and gives the user a link to open in a browser. The app itself comes from **overlays**, the files that hold installed software. The helper names the overlays it needs, and CondaTainer loads them.

This page covers what cnt asks of a helper, from the first step to the pull request.

## Set Up

Fork cnt and add your copy as a source named `dev`, as in [Add a Recipe](recipe.md#set-up).

A helper is one file, `helpers/<name>`, with no extension. When the app has no overlay yet, [add its recipe](recipe.md) first. An app on Conda needs none.

## Write It

[Custom Helper](https://docs.condatainer.org/advanced/custom_helper/) teaches how to write a helper. Start from what is closest to yours:

| Your app | Start from |
|---|---|
| Comes ready in an overlay | [`code-server`](https://github.com/condatainer/cnt/blob/main/helpers/code-server) |
| Runs from Conda packages, and users install more of them | [`jupyterlab`](https://github.com/condatainer/cnt/blob/main/helpers/jupyterlab) |
| Is a desktop program with windows | [`igv`](https://github.com/condatainer/cnt/blob/main/helpers/igv) |

- To let the user pick the version of an overlay, use a [`#SLOT:`](https://docs.condatainer.org/advanced/custom_helper/#let-the-user-choose-an-overlay), as `igv` does.
- To use an overlay only when it is installed, add [`optional=true`](https://docs.condatainer.org/advanced/custom_helper/#module-overlays) to its `#DEP:`, as [`cloudcli`](https://github.com/condatainer/cnt/blob/main/helpers/cloudcli) does.

## Follow the Rules of cnt

**Headers**
- Every helper has a `#DESC:` that says what the app is.
- `#NCPU:`, `#MEM:` and `#TIME:` give defaults that suit a normal session. Scheduler lines such as `#SBATCH` are not accepted.
- Name an operating system overlay without its distro, such as `#DEP: base` or `#DEP: xfce4`. The helper then runs on the distro each user has chosen.

**Parameters**
- Write the name in lower case, and give the variable the script reads with `export=`:

  ```bash
  #PARAM: code_dir export=CODE_DIR optional=true desc='Directory for the VS Code CLI and server'
  ```

**Access**

Other users can be on the same compute node, so only the person who started the app may reach it:

- When the app can listen on a Unix socket, a file that only its owner can open, start it with [`condatainer _helper gate`](https://docs.condatainer.org/advanced/custom_helper/#use-a-socket) and turn its login off. `code-server` and `jupyterlab` do this.
- When the app has only a port, [turn its login on](https://docs.condatainer.org/advanced/custom_helper/#use-a-port-with-a-login). Make a new token at each start and put it in the link, so the user has nothing to type.
- Pass a token to the app in an environment variable or a private file. Other users can see the arguments of a command.

**Messages**
- Put what the user copies, such as a command, in backticks. The dashboard shows it with a copy button:

  ```bash
  condatainer _helper message 'Install more packages: `mm install <package>`'
  ```

**Link**
- Set [`#URL_MODE:`](https://docs.condatainer.org/advanced/custom_helper/#keep-the-browsers-settings) when the app works under a path, so the browser keeps its settings from one run to the next.

## Check It

Run the same commands as for a recipe, in the `cnt` folder:

```bash
condatainer source lint .
condatainer source format .
condatainer source update --check .
python3 scripts/validate_recipes.py
```

## Try It

Run these on the cluster, outside a container. For a helper named `my-service`:

```bash
condatainer helper add my-service -s dev -l user
condatainer helper run my-service -h
condatainer helper run my-service
condatainer helper stop my-service
```

- `add` copies the helper from your copy of cnt into your own folder. After you change it, run `add` again with `--force`.
- `run -h` shows the slots and parameters as a user sees them.
- `run` submits the job. Open the link and use the app: reload the page, and try its terminal, upload and download if it has them.
- When it does not start, see [Find a problem](https://docs.condatainer.org/advanced/custom_helper/#find-a-problem).

## Add Its Page

Each helper has a page on this site, at `site/src/content/docs/helpers/<name>.mdx`. Write what `helper run <name> -h` does not show:

- what the app is for, and how it differs from a similar helper
- what to do on the first start
- where it keeps its files

A few lines are enough. Copy the page of a similar helper, and change the lines at its top. The header of the page and its card on the [Helpers](../helpers/index.mdx) page are made from them:

```yaml
---
title: my-service
description: What the app is for, in one sentence.
group: Desktop apps
project: https://example.org/my-app
color: '#2284F2'
---
```

- The groups are `Notebooks and R`, `Code editors`, `Desktop apps` and `AI agents`.
- `color` is the main color of the app's logo. Without it, the page uses the blue of this site.
- An icon is optional: `site/src/assets/helpers/<name>.svg`, or `.png`. Use one whose license allows it, and add its source to the `README.md` there.
- A screenshot is optional too: `site/src/assets/screenshots/<name>.png`.

## Open a Pull Request

Commit the helper with its page, and follow the same steps as [for a recipe](recipe.md#open-a-pull-request):

```bash
git switch -c add-my-service
git add helpers/my-service site/src/content/docs/helpers/my-service.mdx
git commit -m "feat: add my-service helper"
git push -u origin add-my-service
gh pr create
```

After the merge, `condatainer helper avail` lists the helper for everyone. When you change it later, users get the new version with `condatainer helper upgrade`.

To keep the versions in a slot current, see [Keep a Recipe Current](autoupdate.md).
