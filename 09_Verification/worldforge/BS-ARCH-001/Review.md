# Frontier Ground residence reconstruction

**BS-ARCH-001**

The prior house occupied roughly 6.6 × 5.4 m between exterior wall centerlines. The reconstructed ground floor occupies 10.09 × 7.40 m, or about 74.7 m² gross compared with 35.6 m² before. The second floor occupies a 9.66 × 6.61 m envelope before subtracting the stair opening. Both dimensions exclude balconies and the external roof stair. The foundation and terrain clearing extend west and toward the front lawn. The pool-facing terrace retains the slide connection.

The ground floor pairs a working kitchen and dining area on the west side, with a front lounge and an independent route between the entrance and pool door. The powder room opens off the front of the dining area and gets a high window. The cat nook stays adjacent to the shared living spaces. Upstairs, the bedroom and bath open off a broad gallery west of the spiral. The bedroom has wardrobe storage and circulation along the bed. The bath groups the shower, toilet and vanity around a clear approach. The external garden stair and its arrival deck move west with the building.

The interior maintains a 3.00 m rise between floors. Clear ceiling heights measure about 2.80 m downstairs and 2.53 m upstairs. The interior doors provide 1.06–1.12 m nominal wall openings at 2.03 m high. The human controller is 1.82 m high, with a 0.60 m diameter and a 1.68 m eye height. Furniture and stair dimensions are expressed in metres rather than scaled with the envelope.

- [Before and after](comparison.png)
- [Ground floor overhead](ground.png) and [upper floor overhead](upper.png). These are clipped overhead renders of the actual model, with the front of the house at the bottom.
- [Architectural cutaway](cutaway.png) and [rear elevation view](rear.png)
- [Continuous player-height walkthrough](walkthrough.mp4). The video replays positions produced by the human movement controller. Doors used during the recorded route start open in the visual replay. The video is silent.
- [Controller results and sampled route](routes.json) and [offline Chrome interaction results](playable/browser.json)
- [Source and build manifest](manifest.sha256)

The controller test visits the living and dining zones, powder room, kitchen, upstairs bedroom and full bath, and continues to the terrace and rooftop garden. Both avatars traverse the stair in each direction. The test activates kitchen appliances and taps, the toilets, shower, roof irrigation and feeder. It also exercises the terrace slide and springboard through splash and swim. Offline Chrome separately verifies the playable house, relocated refrigerator, indoor cats, toy and weather controls. The review covers these scripted routes and views. Free-camera angles and arbitrary movement at every surface were not exhaustively tested.
