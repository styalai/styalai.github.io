/* ==========================================================================
   Content — edit this file to change the site.
   Adding a project = copy a block below. Adding a paper = add a line to PAPERS
   and drop the PDF in /papers.
   ========================================================================== */

const PROJECTS = [
  {
    title: "Armstral",
    year: "2026",
    desc:
      "A fine-tune of Ministral 3 3B Reasoning that controls a robot arm by pointing " +
      "at a pixel — a geometric solver does the movement.",
    details: [
      "The model never outputs joint angles or coordinates: one JSON action and one pixel, e.g. {'action': 'pick', 'object': [218, 415]}.",
      "A 16-point calibration turns the 2D pixel position into a 3D point, then inverse kinematics moves the arm — for a new arm, no training is needed, only calibration.",
      "Trained for 3 stages on synthetic scenes: first it learned to point, then to choose an action, and finally to execute real tasks.",
      "Created for the White Circle Halo Competition, ft-mistral track."
    ],
    tags: ["VLM", "Robotics", "MuJoCo"],
    metrics: [
      { v: "3B", l: "parameters" },
      { v: "12.5px", l: "pointing error" },
      { v: "100%", l: "action accuracy" }
    ],
    links: [
      { label: "Demo", href: "https://huggingface.co/spaces/styal/armstral" },
      { label: "Model card", href: "https://huggingface.co/styal/Armstral-3B" }
    ],
    visual: null,
    backdrop: { type: "mujoco" }
  },
  {
    title: "xLSTM-pytorch",
    year: "2024",
    desc:
      "An easy-to-use, efficient PyTorch implementation of xLSTM built directly from " +
      "the paper with PyTorch.",
    details: [
      "The mLSTM and sLSTM blocks are written from the paper.",
      "Two articles: one for the math, one for the architecture.",
      "Validated by training a 3.6M-parameter xLSTM (sLSTM then mLSTM) on TinyShakespeare — 3,000 steps, batch 24, block 124.",
      "MIT licensed, 5 forks, and 373 claps on Medium."
    ],
    tags: ["PyTorch", "Architecture", "MIT"],
    metrics: [
      { v: "71", l: "GitHub stars" },
      { v: "373", l: "claps on Medium" },
      { v: "3.6M", l: "params trained" }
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
    visual: null,
    backdrop: { type: "series", data: "LOSS_XLSTM" }
  },
  {
    title: "LEFFM-1.7B",
    year: "2026",
    desc:
      "A 1.7B-parameter language model built for cheaper decoding: a cascade FFN that " +
      "computes only the most useful units per token, plus a smaller vocabulary.",
    details: [
      "Liquid Efficient Foundation Model, derived from LiquidAI/LFM3-1.7B with both changes trained in.",
      "The gate acts like a router for the up projection, and the up projection acts like a router for the down projection.",
      "Vocabulary cut from 128,000 to 65,536 tokens, another 7.4% fewer parameters.",
      "1.19x faster on CUDA and 1.22x on Metal in batch-1 decode at Q8_0.",
      "It costs only +6.8% bits/byte against the dense control.",
      "Runs through the leffm-llamacpp fork, or directly in transformers with the bf16 weights."
    ],
    tags: ["LLM", "Efficiency", "Sparse FFN"],
    metrics: [
      { v: "1.7B", l: "parameters" },
      { v: "65.6%", l: "FFN FLOPs" },
      { v: "−30%", l: "total FLOPs" },
      { v: "1.22x", l: "faster, Metal" }
    ],
    links: [
      { label: "Model card", href: "https://huggingface.co/styal/leffm-1.7b" },
      { label: "llama.cpp fork", href: "https://github.com/styalai/leffm-llamacpp" }
    ],
    visual: null,
    backdrop: { type: "perceptron", layers: [4, 6, 2] }
  },
  {
    title: "Luciole-115M",
    year: "2025",
    desc:
      "A LLaMA-3-architecture model pretrained from scratch on 3B tokens of highly " +
      "filtered English data.",
    details: [
      "LLaMA-3 architecture, 115M parameters, from scratch with TorchTitan.",
      "3B tokens of highly filtered English text from multiple sources.",
      "Evaluated across HellaSwag, ARC-easy, PIQA, MMLU, CommonsenseQA, WinoGrande, OpenBookQA and GSM8K."
    ],
    tags: ["From scratch", "3B tokens", "English"],
    metrics: [
      { v: "115M", l: "parameters" },
      { v: "3B", l: "tokens" },
      { v: "52.8", l: "ARC-easy" }
    ],
    links: [
      { label: "Model card", href: "https://huggingface.co/styal/Luciole-115M" },
      { label: "Dataset", href: "https://huggingface.co/datasets/styal/LucioleData-2M" },
      { label: "Training code", href: "https://github.com/styalai/Luciole-torchtitan" }
    ],
    visual: {
      // not drawn in the page: the dots build this chart in the background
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
    backdrop: { type: "bench" }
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
      { label: "Code", href: "https://github.com/styalai/player-detection-on-Minecraft-with-YOLOv8" },
      {
        label: "Article",
        href: "https://medium.com/@arthur.lagacherie/fine-tune-yolov8-model-easily-and-for-free-3aa36a92f87b"
      }
    ],
    visual: null,
    backdrop: { type: "boxes" }
  }
];

const PAPERS = [
  {
    kind: "Space · 2026",
    title: "Armstral: controlling a robot arm by pointing",
    note: "A writeup on Armstral, with clips of the arm in action.",
    href: "https://huggingface.co/spaces/styal/armstral"
  },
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
  },
  {
    kind: "Towards AI · 2025",
    title: "Implementing a Large Concept Model with PyTorch",
    note: "Meta's LCM built step by step: sentence-level concepts, SONAR embeddings, a transformer decoder.",
    href: "https://medium.com/towards-artificial-intelligence/implement-a-large-concept-model-with-pytorch-5244c16a8cc0"
  }

  // Adding a paper PDF:
  // 1. put the file in /papers, e.g. papers/luciole.pdf
  // 2. add this entry
  //
  // { kind: "PDF · 2026", title: "Luciole-115M: …", note: "8 pages · preprint",
  //   href: "papers/luciole.pdf" }
];
