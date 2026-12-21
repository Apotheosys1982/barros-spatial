# Notice

This Stability AI Model is licensed under the Stability AI Community License, Copyright © Stability AI Ltd. All Rights Reserved.

Powered by Stability AI.

This repository is a Derivative Work of [Stability-AI/stable-fast-3d](https://github.com/Stability-AI/stable-fast-3d) under the Stability AI Community License Agreement (see `LICENSE.md`).

## Changes made in this Derivative Work

Added a native [MLX](https://github.com/ml-explore/mlx) (Apple Silicon / Metal, unified memory) reimplementation of the SF3D inference pipeline, in `mlx_port/`:

- Neural forward pass: camera embedder, DINOv2 image tokenizer with per-layer AdaLN modulation, two-stream interleaved transformer backbone, pixel-shuffle post-processor, triplane query sampler, and material decoder — reimplemented from scratch in MLX, validated module-by-module against the original PyTorch model to float32 tolerance (see `mlx_port/PLAN.md`).
- Mesh finishing stages (UV unwrapping, texture baking) reimplemented in MLX/numpy.
- Marching-tetrahedra isosurface extraction is intentionally left on the original PyTorch/CPU code (see `mlx_port/PLAN.md` for rationale); it is unmodified from upstream.

The original PyTorch/CUDA implementation and all other files are unchanged and remain as in the upstream repository.
