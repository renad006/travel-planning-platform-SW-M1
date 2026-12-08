// HTL-11 / HTL-12: which free rooms of a hotel can hold a search's guests, and the hotel's price.

export interface FreeRoom {
    maxOccupancy: number;
    pricePerNight: number;
}

/**
 * HTL-12: the hotel's price per night is the price of its cheapest QUALIFYING room.
 * A room qualifies when it can be one of `rooms` free rooms that together fit all `guests`
 * (the room itself plus the largest other free rooms). Returns null when the hotel cannot
 * fit the search at all (HTL-11), so it is left out of the results.
 *
 * Example: free rooms of 1, 2 and 4 guests at $95, $220, $250.
 * - 4 guests, 1 room  -> only the 4-guest room qualifies -> $250
 * - 5 guests, 2 rooms -> 4+1, 4+2 and 2+4 fit, so all three qualify -> $95
 * - 1 guest, 1 room   -> every room qualifies -> $95
 */
export function cheapestQualifyingPrice(free: FreeRoom[], guests: number, rooms: number): number | null {
    if (rooms < 1 || free.length < rooms) return null;

    // capacities largest first, to find the best companions for each room
    const capacities = free.map((r) => r.maxOccupancy).sort((a, b) => b - a);
    const sumOf = (count: number) => capacities.slice(0, count).reduce((sum, n) => sum + n, 0);
    const bestOthers = sumOf(rooms - 1); // the largest rooms - 1 rooms
    const bestOthersPlusOne = sumOf(rooms); // used when this room is itself among the largest

    let cheapest: number | null = null;
    for (const room of free) {
        // if this room is already one of the largest `rooms - 1`, its companions are the next ones
        const isAmongLargest = rooms > 1 && room.maxOccupancy >= capacities[rooms - 2];
        const others = isAmongLargest ? bestOthersPlusOne - room.maxOccupancy : bestOthers;
        if (room.maxOccupancy + others >= guests && (cheapest === null || room.pricePerNight < cheapest)) {
            cheapest = room.pricePerNight;
        }
    }
    return cheapest;
}
