/* ==========================================================================
   Content — edit this file to change the site.
   Adding a project = copy a block below. Adding a paper = add a line to PAPERS
   and drop the PDF in /papers.
   ========================================================================== */

const PROJECTS = [
  {
    title: "xLSTM-pytorch",
    year: "2024",
    desc:
      "An easy-to-use, efficient PyTorch implementation of xLSTM — the mLSTM and sLSTM " +
      "blocks built directly from the paper, packaged as a pip-installable module.",
    details: [
      "The mLSTM and sLSTM blocks are written from the paper, matrix memory and exponential gating included.",
      "Installable in one line: pip install git+https://github.com/styalai/xLSTM-pytorch.",
      "Validated by training an 18M-parameter mLSTM on TinyShakespeare.",
      "MIT licensed, 149 commits, 5 forks."
    ],
    tags: ["PyTorch", "Architecture", "MIT"],
    metrics: [
      { v: "71", l: "GitHub stars" },
      { v: "149", l: "commits" },
      { v: "18M", l: "params trained" }
    ],
    links: [
      { label: "GitHub", href: "https://github.com/styalai/xLSTM-pytorch" },
      {
        label: "Article",
        href: "https://medium.com/@arthur.lagacherie/implement-the-xlstm-paper-from-scratch-with-pytorch-5157a1b40ec8"
      },
      {
        label: "Article 2",
        href: "https://medium.com/@arthur.lagacherie/implement-the-xlstm-paper-from-scratch-with-pytorch-3a2a4ddb4f94"
      }
    ],
    visual: { type: "arch", blocks: ["tokens", "mLSTM", "sLSTM", "logits"], caption: "xLSTM stack, as implemented" },
    backdrop: { type: "curve", seed: 0 }
  },
  {
    title: "LeFFM-1.7B",
    year: "2026",
    desc:
      "A 1.7B-parameter language model trained end to end and released openly on the " +
      "Hugging Face Hub.",
    details: [
      "1.7B parameters, trained end to end.",
      "Weights, tokenizer and generation config published on the Hub.",
      "Loadable with transformers in a few lines."
    ],
    tags: ["LLM", "Pretraining", "Open weights"],
    metrics: [
      { v: "1.7B", l: "parameters" },
      { v: "2026", l: "released" }
    ],
    links: [
      { label: "Model card", href: "https://huggingface.co/styal/leffm-1.7b" }
    ],
    visual: null,
    backdrop: { type: "field" }
  },
  {
    title: "Luciole-115M",
    year: "2025",
    desc:
      "A LLaMA-3-architecture model pretrained from random initialisation on 2.9B tokens " +
      "of filtered French data.",
    details: [
      "LLaMA-3 architecture, 115M parameters, no pretrained initialisation.",
      "2.9B tokens of filtered French text from LucioleData-2M.",
      "Evaluated across HellaSwag, ARC-easy, PIQA, MMLU, CommonsenseQA, WinoGrande, OpenBookQA and GSM8K.",
      "GSM8K sits at 0.0 — near random, which is the expected behaviour at this scale."
    ],
    tags: ["From scratch", "2.9B tokens", "French"],
    metrics: [
      { v: "115M", l: "parameters" },
      { v: "2.9B", l: "tokens" },
      { v: "52.8", l: "ARC-easy" }
    ],
    links: [
      { label: "Model card", href: "https://huggingface.co/styal/Luciole-115M" },
      { label: "Dataset", href: "https://huggingface.co/datasets/styal/LucioleData-2M" }
    ],
    visual: {
      type: "bench",
      caption: "Zero-shot scores, Luciole-115M",
      items: [
        { l: "HellaSwag", v: 27.3 },
        { l: "ARC-easy", v: 52.8 },
        { l: "PIQA", v: 58.6 },
        { l: "MMLU", v: 23.1 },
        { l: "CommonsenseQA", v: 19.7 },
        { l: "WinoGrande", v: 51.4 },
        { l: "OpenBookQA", v: 18.0 }
      ]
    },
    backdrop: { type: "arch", blocks: ["tokens", "LLaMA-3", "logits"] }
  },
  {
    title: "Minecraft player detection",
    year: "2025",
    // TODO(arthur): method (YOLO / RT-DETR?), dataset size, mAP, demo link
    desc:
      "A real-time computer-vision pipeline that finds players inside Minecraft gameplay " +
      "footage.",
    details: [
      "Dataset construction, model training and inference over video."
    ],
    tags: ["Computer vision", "Detection"],
    metrics: [],
    links: [
      { label: "Code", href: "https://github.com/styalai" }
    ],
    visual: null,
    backdrop: { type: "boxes" }
  }
];

const PAPERS = [
  {
    kind: "Medium · 2024",
    title: "Implement the xLSTM paper from scratch with PyTorch",
    note: "A line-by-line walkthrough of the mLSTM and sLSTM blocks.",
    href: "https://medium.com/@arthur.lagacherie/implement-the-xlstm-paper-from-scratch-with-pytorch-5157a1b40ec8"
  },
  {
    kind: "Medium · 2024",
    title: "Understanding xLSTM through code implementation",
    note: "Why exponential gating and the matrix memory behave the way they do.",
    href: "https://medium.com/@arthur.lagacherie/implement-the-xlstm-paper-from-scratch-with-pytorch-3a2a4ddb4f94"
  }

  // Adding a paper PDF:
  // 1. put the file in /papers, e.g. papers/luciole.pdf
  // 2. add this entry
  //
  // { kind: "PDF · 2026", title: "Luciole-115M: …", note: "8 pages · preprint",
  //   href: "papers/luciole.pdf" }
];
