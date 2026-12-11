import { cheapestQualifyingPrice } from './search-price';

// The Grand Willow Hotel, 12 to 15 Jan 2027: rooms 201, 310 and 301 are free
const free = [
    { maxOccupancy: 1, pricePerNight: 95 }, // 201 Single
    { maxOccupancy: 2, pricePerNight: 220 }, // 310 Executive Suite
    { maxOccupancy: 4, pricePerNight: 250 }, // 301 Family Room
];

describe('cheapestQualifyingPrice (HTL-11, HTL-12)', () => {
    it('uses the cheapest room when every room fits the guests', () => {
        expect(cheapestQualifyingPrice(free, 1, 1)).toBe(95);
    });

    it('skips rooms that cannot hold the guests (4 guests, 1 room -> only 301)', () => {
        expect(cheapestQualifyingPrice(free, 4, 1)).toBe(250);
        expect(cheapestQualifyingPrice(free, 2, 1)).toBe(220);
    });

    it('counts the other chosen rooms (5 guests, 2 rooms -> 201 + 301 fits)', () => {
        expect(cheapestQualifyingPrice(free, 5, 2)).toBe(95);
        expect(cheapestQualifyingPrice(free, 6, 2)).toBe(220); // 310 + 301; 201 + 301 holds only 5
    });

    it('handles equal capacities among the largest rooms', () => {
        const twins = [
            { maxOccupancy: 2, pricePerNight: 100 },
            { maxOccupancy: 2, pricePerNight: 80 },
            { maxOccupancy: 1, pricePerNight: 50 },
        ];
        expect(cheapestQualifyingPrice(twins, 4, 2)).toBe(80); // the two 2-guest rooms
        expect(cheapestQualifyingPrice(twins, 3, 2)).toBe(50); // 1 + 2 fits
    });

    it('returns null when the hotel cannot fit the search', () => {
        expect(cheapestQualifyingPrice(free, 5, 1)).toBeNull(); // no single room holds 5
        expect(cheapestQualifyingPrice(free, 2, 4)).toBeNull(); // only 3 rooms free
        expect(cheapestQualifyingPrice([], 1, 1)).toBeNull();
    });
});
