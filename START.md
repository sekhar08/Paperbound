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

## Enter Moonveil Academy

Walk with the **arrow keys** or **WASD**. Approach Professor Elowen and press **E** to speak. On a phone, tap the professor to walk to her or use the directional pad. Accept her lantern and use it at the moonwell to recover the first manuscript leaf. The gold exclamation mark follows the current quest.

Read your collected passages with **J** (Journal) and inspect your equipment with **I** (Satchel). At the archive, find Bram and use his bench to repair the lens that opens the observatory. Optional scholars can give you companion stars. Refreshing the same tab restores your position and possessions.

Choose **Import paper** to summon a different manuscript from a public full-text link or a searchable PDF up to 4 MB. The academy recruits up to three additional scholars according to the paper’s reading load and concepts.

## Read the development session

Open the [Entire session log](SESSION.md) to read the development conversation on GitHub. For the native checkpoint view, install the Entire CLI and run these commands inside the repository:

```sh
git fetch git@github.com:sekhar08/Paperbound.git 'refs/entire/checkpoints/*:refs/entire/checkpoints/*'
entire checkpoint list --session 01a22624-377c-7071-9fcb-b633e5a7d197
```

Copy a checkpoint ID from the list, then run `entire checkpoint explain CHECKPOINT_ID --full` with that ID to read the conversation in your terminal.

Each Moonveil development commit has an Entire checkpoint trailer. Run `git log --format="%h %s%n%(trailers:key=Entire-Checkpoint)"` and use the printed checkpoint ID with `entire checkpoint explain CHECKPOINT_ID --full`.
