# Character attachment through MotionForge

MotionForge maintains the physical body and exposes a visual attachment transform for a later RigForge character. Physics does not need a mesh, skeleton, skin or animation clips. This commission's wire capsule is a diagnostic proxy visible only in Third Person.

## Transform and visibility

- Feet are the authoritative player origin. The runtime uses meter units, right-handed axes and Y up. The attachment is a Three.js group with direct world-space translation from the physical feet, yaw about +Y, and local -Z forward. Orient an imported rig once under an adapter child if its authored forward differs.
- Parent a character visual to the group returned by `worldShell.motion.characterAttachment()` or use `navigation.characterAttachment` from source. Whole-scene reconfiguration creates a new group. Reattach the visual when the new scene is ready. Avoid coupling rendering lifetime to the player simulation.
- Hide the attachment and optional body mesh in First Person to avoid close-plane occlusion. Third Person displays the attachment, and the camera can orbit independently while body yaw tracks actual horizontal velocity. Free flight and Director may view the preserved player transform. RigForge can author separate first-person view models later.
- Capsule height is maintained by the physical controller. To match a character's gait or crouch, drive animation from the reported height and speed, and keep the rig's root displacement in place. A future root-motion bridge needs a separate physics contract.

## Events and state

Canvas events bubble with the `worldshell:player` prefix and one of these suffixes.

| Suffix | Meaning and detail |
| --- | --- |
| `gait` | State transition with previous/new gait. States are idle, walk, sprint, crouch, crouch-walk and airborne. |
| `grounded` | Boolean becomes false on leaving support and true on landing. |
| `jump` | Authorized ground jump starts. |
| `land` | Contact after airborne motion, with pre-impact downward speed. |
| `step` | Physical stride advances to a footfall, with gait and ground distance. |
| `reset` | Player returned to a collision-free ground-relative spawn. |

Events include a player-state snapshot for context. For continuous channels sample `worldShell.motion.snapshot().player` after the frame. Read velocity XYZ for travel direction and magnitude, yaw for facing, capsule height for stance, and grounded/jumps/landings for transition confirmation. Camera cosmetic offsets live on a different interface and must not drive the rig or become physical coordinates. Optional footsteps use the same `step` events and do not govern movement.

The implementation registers solids independently of visual asset imports. A later gameplay layer should attach authored box/cylinder volumes explicitly, then validate clearances with the same physical harness before relying on character movement around an asset.
