# Start Paperbound

Use **Node.js 24** and npm. The starter game and paper imports work without an API key.

## Run the app

From a fresh checkout:

```sh
git clone git@github.com:sekhar08/Paperbound.git
cd Paperbound
npm ci
npm run dev
```

If you already have this repository, run the last two commands from its root. Open [localhost:3000](http://localhost:3000), or use the local URL printed by Next.js if that port is occupied. Stop the server with `Ctrl+C`. On subsequent runs, use `npm run dev`. Run `npm ci` again when the lockfile changes.

## Play your first level

Select **Enter level** on the expedition map to try *Attention Is All You Need*. Read Rowan’s passage, answer the challenge, and write a field note to unlock the next location. Your notes appear in **Field journal** and survive a refresh in the same tab.

To use your own paper, choose **New expedition** and paste a public full-text link or upload a searchable PDF of up to 4 MB. For optional AI explanations, see [How the guides work](README.md#how-the-guides-work).

## Read the development session

Open the [Entire session log](SESSION.md) to read the development conversation on GitHub. For the native checkpoint view, install the Entire CLI and run these commands inside the repository:

```sh
git fetch git@github.com:sekhar08/Paperbound.git 'refs/entire/checkpoints/*:refs/entire/checkpoints/*'
entire checkpoint list --session 01a22624-377c-7071-9fcb-b633e5a7d197
```

Copy a checkpoint ID from the list, then run `entire checkpoint explain CHECKPOINT_ID --full` with that ID to read the conversation in your terminal.
