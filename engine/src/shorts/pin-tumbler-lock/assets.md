# Lock asset inventory

Style: real. Language: fa. No characters or word captions.

| Beat | Place | Props | Status |
|---|---|---|---|
| Key fits, lock refuses rotation | Technical demonstration stage | Cutaway pin-tumbler cylinder, wrong key | Missing: build LockMechanism and LockKey |
| Construct the lock | Same stage | Housing, rotating plug, cam and retracting bolt | Missing: reusable state-driven assembly |
| Add pin pairs and springs | Same stage | Five key pins, five driver pins, compressed helical springs | Missing: PinStack and CoilSpring |
| Insert the key | Same stage | Profiled key blade, shoulder and bow | Missing: physical PBR key, not the existing toon Key |
| Explain the shear line | Same stage | Thin cyan shear-line indicator; red blocking pin | Included in new assembly |
| Correct key, turn plug, retract bolt | Same stage | Same assembly in unlocked state | Included in new assembly |

Existing: CameraRig, RealStage, RealPost, ThreeCanvas, Common/Pop wrapper.
New kit file: src/kit/props/Locks.tsx. Asset test: LockPropsTest.
Geometry is an enlarged educational cutaway, not a manufacturing drawing. The body is cut open toward +Z so the pins and key remain visible. Rotation axis is X. Driver pins stay in the housing; key pins rotate with the plug only after alignment. Mechanical alignment is enforced by the asset.
No real bitting dimensions, bypass steps, picking instructions or security claims.

Validation: TypeScript passed. Three asset contact-sheet passes inspected. Final sheet: out/lock-assets-sheet-v3.png (key outside, wrong key, correct key, rotated plug). The test uses a deliberately wide overview; final shots require tighter framing on each named part. Residual limitation: metallic highlights remain bright during rotation.
