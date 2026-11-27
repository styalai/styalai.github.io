/* Real run of examples/tinyshakespeare.ipynb from styalai/xLSTM-pytorch.
   3000 steps, 3,551,701 parameters, blocks "ms"
   (one mLSTM block then one sLSTM block), MPS, seed 1337.
   train/val cross-entropy measured every 100 steps. */

window.LOSS_XLSTM = [
  { step: 0, train: 4.2563, val: 4.2739 },
  { step: 100, train: 3.1774, val: 3.1878 },
  { step: 200, train: 2.9513, val: 2.9606 },
  { step: 300, train: 2.8138, val: 2.8726 },
  { step: 400, train: 2.7108, val: 2.7631 },
  { step: 500, train: 2.6846, val: 2.6977 },
  { step: 600, train: 2.6469, val: 2.6636 },
  { step: 700, train: 2.5975, val: 2.6176 },
  { step: 800, train: 2.6068, val: 2.6149 },
  { step: 900, train: 2.5947, val: 2.5622 },
  { step: 1000, train: 2.5679, val: 2.5682 },
  { step: 1100, train: 2.5728, val: 2.5811 },
  { step: 1200, train: 2.542, val: 2.5469 },
  { step: 1300, train: 2.5191, val: 2.5627 },
  { step: 1400, train: 2.5225, val: 2.5559 },
  { step: 1500, train: 2.5059, val: 2.5564 },
  { step: 1600, train: 2.5169, val: 2.5134 },
  { step: 1700, train: 2.5311, val: 2.5159 },
  { step: 1800, train: 2.5019, val: 2.506 },
  { step: 1900, train: 2.465, val: 2.5068 },
  { step: 2000, train: 2.4746, val: 2.522 },
  { step: 2100, train: 2.4852, val: 2.5118 },
  { step: 2200, train: 2.4762, val: 2.509 },
  { step: 2300, train: 2.5067, val: 2.5154 },
  { step: 2400, train: 2.4625, val: 2.531 },
  { step: 2500, train: 2.491, val: 2.4954 },
  { step: 2600, train: 2.473, val: 2.5325 },
  { step: 2700, train: 2.4789, val: 2.5156 },
  { step: 2800, train: 2.4878, val: 2.5018 },
  { step: 2900, train: 2.5012, val: 2.5304 },
  { step: 3000, train: 2.4653, val: 2.5086 }
];
