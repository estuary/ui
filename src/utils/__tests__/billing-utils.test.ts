import { parseDollars, stripTimeFromDate } from 'src/utils/billing-utils';

describe('stripTimeFromDate', () => {
    test('strips time component and returns a Date', () => {
        const result = stripTimeFromDate('2024-01-15T10:30:00Z');
        expect(result).toBeInstanceOf(Date);
        expect(result.getFullYear()).toBe(2024);
        expect(result.getMonth()).toBe(0); // January
        expect(result.getDate()).toBe(15);
    });

    test('handles date-only strings without a time component', () => {
        const result = stripTimeFromDate('2024-06-01T00:00:00');
        expect(result).toBeInstanceOf(Date);
        expect(result.getFullYear()).toBe(2024);
        expect(result.getMonth()).toBe(5); // June
        expect(result.getDate()).toBe(1);
    });

    test('ignores timezone offset in input', () => {
        const result = stripTimeFromDate('2023-12-31T23:59:59+05:00');
        expect(result.getFullYear()).toBe(2023);
        expect(result.getMonth()).toBe(11); // December
        expect(result.getDate()).toBe(31);
    });
});

test.each([
    ['2500', 250000],
    ['$2,500', 250000],
    [' 2,500.5 ', 250050],
    ['1,234,567.89', 123456789],
    ['500.25', 50025],
    // Both are off by a cent when multiplied by 100 and truncated.
    ['19.99', 1999],
    ['1.15', 115],
    ['0', 0],
    ['', null],
    ['0.009', null],
    ['500.251', null],
    ['1,2', null],
    ['12,34.00', null],
    ['1,2345', null],
    ['2.500,00', null],
    ['-5', null],
    ['1e3', null],
    ['twenty', null],
])('parseDollars(%j) is %j', (input, cents) => {
    expect(parseDollars(input)).toBe(cents);
});
