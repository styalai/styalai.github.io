"""Train TinyShakespeare on styalai/xLSTM-pytorch.

Mirrors examples/tinyshakespeare.ipynb: 164-dim embeddings, block 124, batch 24,
AdamW 3e-4, 3000 steps. --config picks the blocks, exactly like the README:
'm' for one mLSTM block, 'ms' for an xLSTM (mLSTM then sLSTM). Writes the
measured train/val cross-entropy to loss.json, which is what the site plots.

    pip install torch
    pip install git+https://github.com/styalai/xLSTM-pytorch
    wget https://raw.githubusercontent.com/karpathy/char-rnn/master/data/tinyshakespeare/input.txt
    python xlstm_tinyshakespeare.py --out loss.json
"""

import argparse, json, math, os, random, sys, time
import torch
import torch.nn as nn
from torch.nn import functional as F

from xLSTM.xLSTM import xLSTM as xlstm

p = argparse.ArgumentParser()
p.add_argument("--steps", type=int, default=3000)
p.add_argument("--eval-every", type=int, default=100)
p.add_argument("--out", default="loss.json")
p.add_argument("--config", default="ms", help="block stack, e.g. m or ms")
args = p.parse_args()

torch.manual_seed(1337)
random.seed(1337)

device = os.environ.get("DEV", "cpu")
torch.set_default_device(device)
text = open(os.path.join(os.path.dirname(__file__), "input.txt"), encoding="utf-8").read()
chars = sorted(set(text))
vocab_size = len(chars)
stoi = {c: i for i, c in enumerate(chars)}
data = torch.tensor([stoi[c] for c in text], dtype=torch.long)
n = int(0.1 * len(data))
val_data, train_data = data[:n], data[n:]

batch_size, block_size, n_embd = 24, 124, 164
dropout = 0.2


def get_batch(split):
    d = train_data if split == "train" else val_data
    ix = torch.randint(len(d) - block_size, (batch_size,))
    x = torch.stack([d[i:i + block_size] for i in ix])
    y = torch.stack([d[i + 1:i + block_size + 1] for i in ix])
    return x, y


class Head(nn.Module):
    def __init__(self, head_size):
        super().__init__()
        self.key = nn.Linear(n_embd, head_size, bias=False)
        self.query = nn.Linear(n_embd, head_size, bias=False)
        self.value = nn.Linear(n_embd, head_size, bias=False)
        self.register_buffer("tril", torch.tril(torch.ones(block_size, block_size)))
        self.dropout = nn.Dropout(dropout)

    def forward(self, x):
        B, T, C = x.shape
        k, q = self.key(x), self.query(x)
        wei = q @ k.transpose(-2, -1) * C ** -0.5
        wei = wei.masked_fill(self.tril[:T, :T] == 0, float("-inf"))
        wei = F.softmax(wei, dim=-1)
        return self.dropout(wei) @ self.value(x)


class MultiHeadAttention(nn.Module):
    def __init__(self, num_heads, head_size):
        super().__init__()
        self.heads = nn.ModuleList([Head(head_size) for _ in range(num_heads)])
        self.proj = nn.Linear(num_heads * head_size, n_embd)
        self.dropout = nn.Dropout(dropout)

    def forward(self, x):
        out = torch.cat([h(x) for h in self.heads], dim=-1)
        return self.dropout(self.proj(out))


class Transformer(nn.Module):
    def __init__(self, vocab_size, x, config_layers, device):
        super().__init__()
        self.vocab_size = vocab_size
        self.n_embd = x.shape[2]
        self.block_size = x.shape[1]
        self.device = device
        self.token_embedding_table = nn.Embedding(vocab_size, self.n_embd)
        self.position_embedding_table = nn.Embedding(self.block_size, self.n_embd)
        self.xlstm = xlstm(config_layers, x)
        self.ln_f = nn.LayerNorm(self.n_embd)
        self.head = nn.Linear(self.n_embd, vocab_size)

    def forward(self, idx, targets=None):
        B, T = idx.shape
        x = self.token_embedding_table(idx) + self.position_embedding_table(torch.arange(T))
        x = self.ln_f(self.xlstm(x))
        logits = self.head(x)
        loss = None
        if targets is not None:
            B, T, C = logits.shape
            loss = F.cross_entropy(logits.view(B * T, C), targets.view(B * T))
        return logits, loss


@torch.no_grad()
def estimate_loss(model, iters=3):
    out = {}
    model.eval()
    for split in ("train", "val"):
        losses = torch.zeros(iters)
        for k in range(iters):
            X, Y = get_batch(split)
            _, loss = model(X, Y)
            losses[k] = loss.item()
        out[split] = losses.mean().item()
    model.train()
    return out


x = torch.zeros(batch_size, block_size, n_embd)
model = Transformer(vocab_size, x, args.config, device).to(device)
params = sum(p.numel() for p in model.parameters())
print(f"config {args.config} params {params:,}", flush=True)

opt = torch.optim.AdamW(model.parameters(), lr=3e-4)
curve = []
t0 = time.time()
for it in range(args.steps + 1):
    if it % args.eval_every == 0:
        l = estimate_loss(model)
        curve.append({"step": it, "train": round(l["train"], 4), "val": round(l["val"], 4)})
        print(f"step {it}: train {l['train']:.4f} val {l['val']:.4f} "
              f"({time.time() - t0:.1f}s)", flush=True)
    if it == args.steps:
        break
    xb, yb = get_batch("train")
    _, loss = model(xb, yb)
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=0.5)
    opt.zero_grad(set_to_none=True)
    loss.backward()
    opt.step()

out_path = os.path.join(os.path.dirname(__file__), args.out)
json.dump({"params": params, "steps": args.steps, "curve": curve}, open(out_path, "w"), indent=1)
print("wrote", out_path, f"in {time.time() - t0:.1f}s", flush=True)
