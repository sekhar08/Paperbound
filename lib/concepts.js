/** Short, authored primers. Match only terms that appear in the level's source. */
const concepts = [
  [
    "self-attention",
    /\bself[- ]attention\b/i,
    "Each token combines information from other positions in the same input. The weights depend on the input, so the same word can draw on different context in different sentences.",
    [
      "Copying only the previous token",
      "Assigning a fixed meaning to every sentence",
    ],
  ],
  [
    "attention",
    /\battention (?:mechanism|weight|head)|multi-head attention/i,
    "Attention uses weights to combine relevant information. For a word in a sentence, those weights can emphasize the other words that help interpret it.",
    [
      "Removing the order of all training examples",
      "Counting how often the entire document repeats",
    ],
  ],
  [
    "recurrence",
    /\b(?:recurrent|recurrence)\b/i,
    "A recurrent model carries information from one sequence step into the next. A later step depends on the state produced at an earlier step.",
    [
      "Training an independent model for every word",
      "Comparing all possible labels with a human survey",
    ],
  ],
  [
    "embedding",
    /\bembeddings?\b/i,
    "An embedding represents an item, such as a word, with a list of numbers that a model can work with. Relationships between these representations can capture useful similarities.",
    [
      "A list of hand-written explanations for every prediction",
      "A score measuring how long a model takes to train",
    ],
  ],
  [
    "ablation",
    /\bablation\b/i,
    "An ablation changes or removes a component and repeats the evaluation. The difference offers evidence about that component’s role under the conditions tested.",
    [
      "A summary of every paper on a topic",
      "An estimate of the cost of collecting a dataset",
    ],
  ],
  [
    "baseline",
    /\bbaselines?\b/i,
    "A baseline gives the authors a reference point. To interpret a gain, check what they compared against and whether both approaches faced the same task.",
    [
      "An upper bound that every future method must respect",
      "A list of the parameters learned during training",
    ],
  ],
  [
    "benchmark",
    /\bbenchmarks?\b/i,
    "A benchmark is a shared task with a way to measure performance. Its result describes performance under those particular test conditions.",
    [
      "A guarantee that a method works in every setting",
      "A single training example used to choose a model name",
    ],
  ],
  [
    "BLEU",
    /\bBLEU\b/,
    "BLEU compares sequences of words in machine translations with reference translations. It gives a benchmark score while leaving some aspects of meaning and fluency unmeasured.",
    [
      "The number of languages the model understands",
      "The elapsed time needed to translate a sentence",
    ],
  ],
  [
    "accuracy",
    /\baccuracy\b/i,
    "Accuracy is the fraction of evaluated predictions marked correct. Reading it alongside the test set and class balance helps you interpret the score.",
    [
      "The number of examples used in training",
      "The average time needed to make a prediction",
    ],
  ],
  [
    "perplexity",
    /\bperplexity\b/i,
    "Perplexity measures how surprising the observed tokens were to a language model. On the same tokenization and test data, a lower value means the model assigned more probability to what occurred.",
    [
      "The number of different words a person knows",
      "A measure of how quickly a training run finished",
    ],
  ],
  [
    "generalization",
    /\bgenerali[sz](?:ation|e|es|ing)\b/i,
    "Generalization concerns how well a learned method works on examples beyond its training data. Look for which new examples the authors actually evaluated.",
    [
      "Memorizing a lookup table of the training answers",
      "Counting the number of figures in the paper",
    ],
  ],
  [
    "gradient descent",
    /\bgradient descent\b/i,
    "Gradient descent updates parameters using the slope of a loss function. Each update aims to move the parameters toward a smaller loss.",
    [
      "Selecting the largest observation in a sample",
      "Assigning class labels by alphabetical order",
    ],
  ],
  [
    "random assignment",
    /\brandom(?:ly assigned|ized trial| assignment)\b/i,
    "Random assignment uses chance to put study units into groups. This helps make the groups comparable before the treatment.",
    [
      "Choosing the most successful group after observing its outcome",
      "Using every available example as a control",
    ],
  ],
  [
    "confidence interval",
    /\bconfidence intervals?\b/i,
    "A confidence interval reports uncertainty around an estimate. Its coverage describes how the estimation procedure behaves across repeated samples under its assumptions.",
    [
      "The full range of every observation in the sample",
      "A count of how many reviewers agreed with the paper",
    ],
  ],
];
export function conceptIn(text, seen) {
  const match = concepts.find(
    ([term, pattern]) => !seen.has(term) && pattern.test(text),
  );
  return match
    ? { term: match[0], meaning: match[2], alternatives: match[3] }
    : null;
}
