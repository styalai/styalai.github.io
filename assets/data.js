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
    visual: { type: "image", src: "assets/loss-xlstm.png", caption: "mLSTM · TinyShakespeare · train loss over 3k steps" },
    backdrop: { type: "image", src: "assets/loss-xlstm.png" }
  },
  {
    title: "LeFFM-1.7B",
    year: "2026",
    desc:
      "A 1.7B-parameter language model built for cheaper decoding: a cascade FFN that " +
      "computes only the most useful units per token, plus a smaller vocabulary.",
    details: [
      "Liquid Efficient Foundation Model, derived from LiquidAI/LFM3-1.7B with both changes trained in.",
      "Cascade FFN: the gate reads all 7,680 units, then only 5,120 rows and 2,304 columns are computed — 65.6% of dense FLOPs.",
      "Vocabulary cut from 128,000 to 65,536 tokens, another 7.4% fewer parameters.",
      "1.19x faster on CUDA and 1.22x on Metal in batch-1 decode at Q8_0; it costs +6.8% bits/byte against the dense control.",
      "Runs through the leffm-llamacpp fork, or directly in transformers with the bf16 weights."
    ],
    tags: ["LLM", "Efficiency", "Sparse FFN"],
    metrics: [
      { v: "1.7B", l: "parameters" },
      { v: "65.6%", l: "dense FLOPs" },
      { v: "1.22x", l: "faster, Metal" }
    ],
    links: [
      { label: "Model card", href: "https://huggingface.co/styal/leffm-1.7b" },
      { label: "llama.cpp fork", href: "https://github.com/styalai/leffm-llamacpp" }
    ],
    visual: null,
    backdrop: { type: "mlp", hidden: 12, active: 4 }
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
