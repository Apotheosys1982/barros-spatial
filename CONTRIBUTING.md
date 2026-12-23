# Maintaining a recoverable production

1. Recover AGENTS.md, the project ledger and current authority. Work on a separate branch. Keep active development, installed applications, skills and registries local.
2. Record decisions, failed attempts, runtime dependencies, versions, licenses and test commands. Record which artifacts are irreplaceable and which are derived. Never infer artistic approval from a passing test.
3. Review and stage named source paths. Keep ordinary Git below the 1 GB target and prefer small text or build inputs. Publish approved assets in a versioned GitHub release with a matching manifest and tested public restore instructions. Exclude secrets and restricted materials. Document any missing dependencies. Deduplicate only on full content hash. Preserve aliases, modes and provenance. Keep each batch bounded and check actual free space between batches.
4. Verify the returned asset digest and retrieve independently. Reconstruct and hash each file. Run representative builds and tests in a separate approved environment. Record failures and limitations in BLACKBOX. Keep the earlier release, manifests and recovery bundle.
5. Below 5 GB free, suspend large jobs. Aim for 15 GB of operating headroom. Never offload an irreplaceable original without redundant verified copies. Produce the exact candidate list, confirm active dependencies, compare hashes again and obtain explicit operator approval. Measure free bytes after any authorized removal. Never touch system swap.

A private archival upload has no authority to publish a production, add a subscription or authorize a paid job.
