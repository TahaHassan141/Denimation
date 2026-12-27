/* Sample catalogue. Names, prices, sizes and measurements are placeholders from the design
   and must be replaced with the client's real products. */
const PRODUCTS = [
  { id: 'straight-raw-indigo', name: 'Straight, Raw Indigo', img: 'p1', fabric: 'Heavy weight', fit: 'Straight', wash: 'Raw indigo', price: 4950, who: ['men'],
    waists: [28, 30, 31, 32, 33, 34, 36, 38], soldOut: [28],
    text: 'A straight leg in firm indigo denim. It starts dark and stiff, then fades and softens where you move.',
    care: 'Heavy weight cotton denim, made by Denimation in Karachi. Wash inside out in cold water and dry in the shade. The indigo may rub off on light fabric for the first few wears.' },
  { id: 'slim-mid-blue', name: 'Slim, Mid Blue', img: 'p2', fabric: 'Cotton stretch', fit: 'Slim', wash: 'Mid blue', price: 4450, who: ['men'],
    waists: [28, 30, 31, 32, 33, 34, 36, 38], soldOut: [],
    text: 'A slim leg in cotton stretch denim. It gives when you move and holds its line.' },
  { id: 'wide-leg-indigo', name: 'Wide Leg, Indigo', img: 'p5', fabric: 'Medium weight', fit: 'Wide leg', wash: 'Indigo', price: 4950, who: ['women'],
    waists: [28, 30, 31, 32, 33, 34, 36], soldOut: [],
    text: 'A high rise and a wide leg in medium weight denim, easy in any season.' },
  { id: 'relaxed-light-wash', name: 'Relaxed, Light Wash', img: 'p4', fabric: 'Medium weight', fit: 'Relaxed', wash: 'Light wash', price: 4750, who: ['men', 'women'],
    waists: [28, 30, 31, 32, 33, 34, 36, 38, 40], soldOut: [],
    text: 'A roomy leg in medium weight denim with a light wash. The everyday pair.' },
  { id: 'slim-washed-charcoal', name: 'Slim, Washed Charcoal', img: 'p3', fabric: 'Cotton stretch', fit: 'Slim', wash: 'Charcoal', price: 4450, who: ['men'],
    waists: [28, 30, 31, 32, 33, 34, 36, 38], soldOut: [],
    text: 'A slim leg in washed charcoal. Cotton stretch gives when you move and holds its line.' },
  { id: 'kids-straight-mid-blue', name: 'Kids Straight, Mid Blue', img: 'p6', fabric: 'Medium weight', fit: 'Straight', wash: 'Mid blue', price: 2950, who: ['kids'],
    waists: [22, 24, 26, 28], soldOut: [], inseams: [20, 22, 24, 26],
    text: 'A straight leg in medium weight denim, made for growing and playing.' },
];
const INSEAMS = [28, 29, 30, 31, 32, 33, 34];
/* size, waist, front rise, thigh, knee, leg opening. Inches, measured flat. */
const MEASURES = [
  [30, 15.5, 10.25, 11.25, 8.25, 7.5],
  [31, 16, 10.25, 11.5, 8.5, 7.5],
  [32, 16.5, 10.5, 11.75, 8.5, 7.75],
  [33, 17, 10.5, 12, 8.75, 7.75],
  [34, 17.5, 10.75, 12.25, 8.75, 8],
  [36, 18.5, 11, 12.75, 9, 8.25],
];
const COD_FEE = 250;      /* cash on delivery */
const PAIR_SAVING = 0.1;  /* taken off every two pairs */
