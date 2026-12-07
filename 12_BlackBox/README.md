# BlackBox

`events.jsonl` is the chronological journal. Give every consequential operation a timestamp, work order, environment, source inputs, method, output references, observed result, errors, corrections, verification disposition and authorized next action. Keep distinct filenames for repeated and failed verification runs. Preserve earlier journal lines. Commit journal, work order, receipts and checkpoint together when advancing state. `state.json` is the recovery checkpoint. A mismatch between the work order and state must be reconciled from persisted history before work continues. Local source ZIPs carry their own integrity manifest.

To append a record with the local schema and timestamp check, use `python3 lab.py record-event EVENT.json`. Create the event from an observed result and record its explicit UTC timestamp.
