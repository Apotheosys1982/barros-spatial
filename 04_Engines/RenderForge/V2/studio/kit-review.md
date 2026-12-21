# Solace component review

These 1600 × 900 studio captures use a shared test light and isolated zones. Compare against the retained corresponding captures under art, art/rooms and art/garden. Run node studio/kit-stage.js followed by house, rooms or garden as its first argument. A second argument of variant selects bronze, 2.55 m glazing and a shifted seat.

* The wider bay moves the two reveals, gaskets, sill, curtains, cedar returns and wall segments together. Compare the two sash views. Fin centres follow the original 88 mm spacing and the count at each reveal changes. The wall remains impassable at the sill.
* The kitchen view now separates ribbed fronts from bookmatched-looking veneered slabs and drawers. Grain is UV mapped. Adjacent slabs do not come from a measured sequential veneer cut.
* Quilt and hem show an independently draped sheet and coverlet. An initial low-angle capture exposed a gap underneath the bedspread. The final geometry shortens the linen at corners, turns the quilt lip inward, and shows fabric on both faces. The vertex clearance to the floor is in kit-check.json. The folds are a parametric study, with no fabric simulation.
* Olive and hero show narrower leaves and curved seed heads. Some leaf repetition remains visible at the nearest distances. The stages exclude atmospheric lighting and cannot establish the final balance.

Run node studio/kit-check.js to exercise four parameter sets. These checks use neutral stand-in materials with unit texture spans. Their purpose is collision, geometry and ray validation. See the browser captures for actual finish bindings.
