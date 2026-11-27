/* Real run of examples/tinyshakespeare.ipynb from styalai/xLSTM-pytorch.
   3000 steps, 3,551,701 parameters, blocks "sm"
   (one sLSTM block then one mLSTM block), MPS, seed 1337.
   train/val cross-entropy measured every 100 steps. */

window.LOSS_XLSTM = [
  { step: 0, train: 4.2617, val: 4.2953 },
  { step: 100, train: 2.4919, val: 2.502 },
  { step: 200, train: 2.2043, val: 2.2792 },
  { step: 300, train: 2.0421, val: 2.1263 },
  { step: 400, train: 1.9193, val: 2.0443 },
  { step: 500, train: 1.8554, val: 1.9612 },
  { step: 600, train: 1.8334, val: 1.9238 },
  { step: 700, train: 1.7683, val: 1.8312 },
  { step: 800, train: 1.7253, val: 1.8236 },
  { step: 900, train: 1.7041, val: 1.7949 },
  { step: 1000, train: 1.6489, val: 1.7604 },
  { step: 1100, train: 1.6935, val: 1.7796 },
  { step: 1200, train: 1.6167, val: 1.78 },
  { step: 1300, train: 1.5803, val: 1.7279 },
  { step: 1400, train: 1.5545, val: 1.7198 },
  { step: 1500, train: 1.5924, val: 1.6839 },
  { step: 1600, train: 1.5536, val: 1.683 },
  { step: 1700, train: 1.5557, val: 1.6938 },
  { step: 1800, train: 1.5708, val: 1.6335 },
  { step: 1900, train: 1.512, val: 1.6693 },
  { step: 2000, train: 1.4884, val: 1.6806 },
  { step: 2100, train: 1.4981, val: 1.6797 },
  { step: 2200, train: 1.4782, val: 1.6236 },
  { step: 2300, train: 1.5905, val: 1.6988 },
  { step: 2400, train: 1.4688, val: 1.6393 },
  { step: 2500, train: 1.4811, val: 1.5883 },
  { step: 2600, train: 1.4405, val: 1.6 },
  { step: 2700, train: 1.441, val: 1.6333 },
  { step: 2800, train: 1.4599, val: 1.5941 },
  { step: 2900, train: 1.4729, val: 1.6221 },
  { step: 3000, train: 1.4443, val: 1.6193 }
];
