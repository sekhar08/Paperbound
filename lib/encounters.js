import { folk, rooms } from "./academy";
const give = (label, reward) => ({ label, reward });
const travel = (room, spawn) => ({
  label: "Enter " + rooms[room].short,
  room,
  spawn,
});
export function encounter(g, e) {
  const has = (name) => g.items.includes(name),
    read = (n) => g.leaves.includes(n);
  const talk = (speaker, body, actions = [], chapter = null, title = "") => ({
    speaker,
    body,
    actions,
    chapter,
    title: title || folk[speaker]?.name || e.name,
  });
  if (e.special) {
    const { term, meaning, chapter } = e.special,
      claimed = g.charms.includes(e.id);
    return talk(
      e.id,
      meaning +
        " " +
        (claimed
          ? "Your star already follows you."
          : read(chapter)
            ? "You have recovered the leaf I study. Let me kindle a companion star for your journey."
            : "Find my leaf in the manuscript, then return. I can kindle a companion star for you."),
      claimed || !read(chapter)
        ? []
        : [give("Kindle companion star", { charm: e.id })],
      chapter,
    );
  }
  switch (e.id) {
    case "elowen":
      return has("Lantern")
        ? talk(
            "elowen",
            "Hold the lantern over the moonwell. Its reflection reveals the question that set the authors on their journey.",
            [],
            0,
          )
        : talk(
            "elowen",
            "The wind stripped five leaves from our visiting manuscript. Take my lantern to the moonwell. Its first leaf holds the problem the authors wanted to solve.",
            [give("Take the lantern", { item: "Lantern" })],
            0,
          );
    case "fountain":
      return !has("Lantern")
        ? talk(
            null,
            "Something glimmers below the water. Professor Elowen carries a lantern that can reach it.",
          )
        : talk(
            null,
            read(0)
              ? "The first leaf rests in your journal. Its seal opens the west archive."
              : "You lower the lantern. Ink rises through the water and forms the first leaf. Its seal bears the mark of the west archive.",
            read(0) ? [] : [give("Recover the question leaf", { leaf: 0 })],
            0,
          );
    case "archiveDoor":
      return read(0)
        ? talk(
            null,
            "The silver seal on your question leaf fits the arch. Beyond it, books whisper in their sleep.",
            [travel("archive", [3, 8])],
          )
        : talk(
            null,
            "The archive is sealed. A moonwell sigil sits in the keyhole.",
          );
    case "courtDoor":
      return talk(null, "Night air slips through the arch.", [
        travel("court", [3, 8]),
      ]);
    case "returnArchive":
      return talk(null, "The spiral stair descends to the archive.", [
        travel("archive", [28, 8]),
      ]);
    case "spireDoor":
      return has("Star lens")
        ? talk(
            null,
            "Your repaired lens catches a thread of starlight. The gate swings open.",
            [travel("spire", [3, 8])],
          )
        : talk(
            null,
            "The gate needs a working star lens. Master Bram keeps its frame in the archive.",
          );
    case "bram":
      return has("Lens frame")
        ? talk(
            "bram",
            "The idea folio lies on the west desk. The method folio lies to the east. Bring them to the lens bench, then turn its prisms to carry a single beam.",
            [],
            2,
          )
        : talk(
            "bram",
            "Ideas give a lens its shape. Methods bring it into focus. Recover both folios from my reading desks and I can lend you my bench.",
            [give("Accept the lens frame", { item: "Lens frame" })],
            2,
          );
    case "idea":
    case "method": {
      const n = e.id === "idea" ? 1 : 2;
      return talk(
        null,
        g.paper.chapters[n].talk +
          (read(n)
            ? " You have tucked this leaf into your journal."
            : " Gold letters settle into the blank folio."),
        read(n) ? [] : [give("Lift the " + e.id + " folio", { leaf: n })],
        n,
      );
    }
    case "bench":
      return !has("Lens frame")
        ? talk(
            null,
            "The brass clamp is empty. Ask Master Bram for a lens frame.",
          )
        : !read(1) || !read(2)
          ? talk(
              null,
              "Two engraved sockets await the idea and method folios. Search the reading desks.",
            )
          : has("Star lens")
            ? talk(
                null,
                "The lenses hum in unison. Your star lens opens the east gate.",
              )
            : talk(
                "bram",
                "Set the two folios in the frame. Turn the mirrors until light travels from the lantern to the star.",
                [{ label: "Work the lens bench", puzzle: true }],
              );
    case "scope":
      return talk(
        null,
        read(3)
          ? "The telescope still points at the same piece of evidence."
          : "Through the lens, a result takes its place among the stars. Fix this observation to your chart and take it to Senna.",
        read(3) ? [] : [give("Chart the evidence", { leaf: 3 })],
        3,
      );
    case "senna":
      return !read(3)
        ? talk(
            "senna",
            "Before we bind a claim, we need its evidence. Take your star lens to the telescope.",
          )
        : talk(
            "senna",
            g.paper.chapters[4].talk +
              " Carry this margin to the binding altar. There is room for your own account of the paper.",
            read(4) ? [] : [give("Take the final margin", { leaf: 4 })],
            4,
          );
    case "loom":
      return g.bound
        ? talk(null, g.note, [], null, "Your bound manuscript")
        : g.leaves.length === 5
          ? talk(
              null,
              "The five leaves circle the altar. Give them a binding inscription in your own words.",
              [{ label: "Inscribe the manuscript", bind: true }],
            )
          : talk(
              null,
              "Five recesses hold the manuscript together. Seek the remaining leaves.",
            );
    default:
      return talk(null, "The stone is quiet.");
  }
}
