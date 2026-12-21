export const upperFloor=3.14;
export const upperDeck={left:-3.54,right:3.54,far:-3.96,near:-2.16};
export const slideEntrance=[1.54,upperFloor,upperDeck.far+.27];

// Exterior wall centerlines in house-local metres. The rear terrace and slide
// share their existing datum with the pool, while the house grows west and south.
export const residence = {
  west:-6.65, east:3.44, rear:-2.70, front:4.70,
  upperEast:3.01, upperRear:upperDeck.near, upperFront:4.45,
  roofWest:-7.05, balconyWest:-7.05, balconyFront:5.95,
  bedroomBoundary:-2.55,
};
