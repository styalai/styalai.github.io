/* ==========================================================================
   Content — edit this file to change the site.
   Adding a project = copy a block below. Adding a paper = add a line to PAPERS
   and drop the PDF in /papers.
   ========================================================================== */

const PROJECTS = [
  {
    title: "xLSTM-pytorch",
    // shown on the right, one line each
    metrics: ["71 ★", "149 commits", "18M params"],
    desc:
      "An easy-to-use, efficient PyTorch implementation of xLSTM — the mLSTM and sLSTM " +
      "blocks built directly from the paper, packaged as a pip-installable module and " +
      "validated by training an 18M-parameter model on TinyShakespeare.",
    tags: ["PyTorch", "Architecture", "MIT"],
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
    // hand-drawn loss curve seed; omit to hide the sparkline
    spark: 0
  },
  {
    title: "LeFFM-1.7B",
    metrics: ["1.7B params", "Hugging Face"],
    // TODO(arthur): what does LeFFM stand for, and what was it trained on?
    desc:
      "A 1.7B-parameter language model trained end to end and released openly on the " +
      "Hugging Face Hub — weights, tokenizer and generation config ready to load with " +
      "transformers.",
    tags: ["LLM", "Pretraining", "Open weights"],
    links: [
      { label: "Model card", href: "https://huggingface.co/styal/leffm-1.7b" }
    ],
    spark: 1
  },
  {
    title: "Luciole-115M",
    metrics: ["115M params", "2.9B tokens", "ARC 52.8"],
    desc:
      "A LLaMA-3-architecture model pretrained from random initialisation on 2.9B tokens " +
      "of filtered French data (LucioleData-2M), with a benchmark harness for the standard " +
      "evaluation suite.",
    tags: ["From scratch", "2.9B tokens", "French"],
    links: [
      { label: "Model card", href: "https://huggingface.co/styal/Luciole-115M" },
      { label: "Dataset", href: "https://huggingface.co/datasets/styal/LucioleData-2M" }
    ],
    spark: 2
  },
  {
    title: "Minecraft player detection",
    metrics: ["Real-time", "Video"],
    // TODO(arthur): method (YOLO / RT-DETR?), dataset size, mAP, demo link
    desc:
      "A real-time computer-vision pipeline that finds players inside Minecraft gameplay " +
      "footage — dataset construction, training, and inference running over video.",
    tags: ["Computer vision", "Detection"],
    links: [
      { label: "Code", href: "https://github.com/styalai" }
    ],
    spark: 3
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
