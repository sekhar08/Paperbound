export const topics = [
  {
    "skill": "The problem",
    "cue": "What problem makes this work worth doing? Look for what was difficult before the authors stepped in."
  },
  {
    "skill": "The core idea",
    "cue": "Find the simplest version of the idea. Imagine explaining it to a friend in a single sentence."
  },
  {
    "skill": "The method",
    "cue": "Follow one example through the method. What goes in, what changes, and what comes out?"
  },
  {
    "skill": "The evidence",
    "cue": "Find a comparison, observation, or argument. Say exactly which claim it supports."
  },
  {
    "skill": "The contribution",
    "cue": "What sets this work apart? Name a difference from earlier work, then a limit on what the paper establishes."
  }
];

export const starter = {
  "title": "Attention Is All You Need",
  "byline": "Vaswani et al. · 2017",
  "kind": "Starter paper",
  "url": "https://arxiv.org/html/1706.03762v7",
  "mode": "authored",
  "chapters": [
    {
      "label": "Section 1 · Introduction",
      "url": "https://arxiv.org/html/1706.03762v7#S1",
      "passage": "Recurrent models typically factor computation along the symbol positions of the input and output sequences.",
      "talk": "Picture a row of translators. If each must wait for the previous word before starting, a longer sentence means a longer wait. The authors ask whether training can avoid that bottleneck."
    },
    {
      "label": "Section 3.2 · Attention",
      "url": "https://arxiv.org/html/1706.03762v7#S3.SS2",
      "passage": "Reading note: Attention combines information from different positions, giving more weight to positions that matter for the current representation.",
      "talk": "In “the animal crossed because it was hungry,” interpreting “it” depends on another word. Self-attention lets a position draw information directly from other positions in its input."
    },
    {
      "label": "Section 3.5 · Positional encoding",
      "url": "https://arxiv.org/html/1706.03762v7#S3.SS5",
      "passage": "Reading note: The model adds position information to the input embeddings so it can use the order of the tokens.",
      "talk": "Compare “cats chase mice” with “mice chase cats.” The words match, yet the meanings differ. Position signals help the model keep track of that difference."
    },
    {
      "label": "Section 6.1 · Machine translation",
      "url": "https://arxiv.org/html/1706.03762v7#S6.SS1",
      "passage": "Reading note: The larger Transformer scored 28.4 BLEU on the WMT 2014 English-to-German translation benchmark.",
      "talk": "BLEU measures overlap with reference translations. When you read a score, keep its dataset, language pair, and comparison attached to it."
    },
    {
      "label": "Sections 6–7 · Results and conclusion",
      "url": "https://arxiv.org/html/1706.03762v7#S7",
      "passage": "Reading note: The authors evaluate an attention-based architecture on translation and also examine English constituency parsing.",
      "talk": "The distinctive contribution is a translation architecture built around attention that could train in parallel. The reported experiments establish results on particular tasks. A new task needs its own evaluation."
    }
  ],
  "specialists": [
    {
      "term": "Self-attention",
      "meaning": "Each word can borrow information from other positions in the same input. Which positions matter depends on the sentence.",
      "chapter": 1
    },
    {
      "term": "BLEU",
      "meaning": "This score compares a translation with reference translations. A better score on this benchmark still leaves questions about fluency and other languages.",
      "chapter": 3
    }
  ]
};
