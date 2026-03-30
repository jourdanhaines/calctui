export interface ConversionUnit {
    id: string;
    label: string;
    symbol: string;
}

export interface ConversionCategory {
    id: string;
    name: string;
    units: ConversionUnit[];
}

export const CONVERSION_CATEGORIES: ConversionCategory[] = [
    {
        id: 'base-encoding',
        name: 'Base Encoding',
        units: [
            { id: 'hex', label: 'Hexadecimal', symbol: 'hex' },
            { id: 'decimal', label: 'Decimal', symbol: 'dec' },
            { id: 'octal', label: 'Octal', symbol: 'oct' },
            { id: 'binary', label: 'Binary', symbol: 'bin' },
            { id: 'base64', label: 'Base64', symbol: 'b64' },
            { id: 'base58', label: 'Base58', symbol: 'b58' },
            { id: 'ascii', label: 'ASCII Text', symbol: 'ascii' },
        ],
    },
    {
        id: 'temperature',
        name: 'Temperature',
        units: [
            { id: 'celsius', label: 'Celsius', symbol: '°C' },
            { id: 'fahrenheit', label: 'Fahrenheit', symbol: '°F' },
            { id: 'kelvin', label: 'Kelvin', symbol: 'K' },
        ],
    },
    {
        id: 'length',
        name: 'Length',
        units: [
            { id: 'meters', label: 'Meters', symbol: 'm' },
            { id: 'kilometers', label: 'Kilometers', symbol: 'km' },
            { id: 'centimeters', label: 'Centimeters', symbol: 'cm' },
            { id: 'millimeters', label: 'Millimeters', symbol: 'mm' },
            { id: 'miles', label: 'Miles', symbol: 'mi' },
            { id: 'yards', label: 'Yards', symbol: 'yd' },
            { id: 'feet', label: 'Feet', symbol: 'ft' },
            { id: 'inches', label: 'Inches', symbol: 'in' },
        ],
    },
    {
        id: 'weight',
        name: 'Weight',
        units: [
            { id: 'grams', label: 'Grams', symbol: 'g' },
            { id: 'kilograms', label: 'Kilograms', symbol: 'kg' },
            { id: 'milligrams', label: 'Milligrams', symbol: 'mg' },
            { id: 'pounds', label: 'Pounds', symbol: 'lb' },
            { id: 'ounces', label: 'Ounces', symbol: 'oz' },
            { id: 'tonnes', label: 'Tonnes', symbol: 't' },
        ],
    },
    {
        id: 'data',
        name: 'Data Size',
        units: [
            { id: 'bytes', label: 'Bytes', symbol: 'B' },
            { id: 'kilobytes', label: 'Kilobytes', symbol: 'KB' },
            { id: 'megabytes', label: 'Megabytes', symbol: 'MB' },
            { id: 'gigabytes', label: 'Gigabytes', symbol: 'GB' },
            { id: 'terabytes', label: 'Terabytes', symbol: 'TB' },
            { id: 'kibibytes', label: 'Kibibytes', symbol: 'KiB' },
            { id: 'mebibytes', label: 'Mebibytes', symbol: 'MiB' },
            { id: 'gibibytes', label: 'Gibibytes', symbol: 'GiB' },
        ],
    },
    {
        id: 'timestamp',
        name: 'Timestamp',
        units: [
            { id: 'unix', label: 'Unix Timestamp', symbol: 's' },
            { id: 'unix-ms', label: 'Unix Millis', symbol: 'ms' },
            { id: 'iso', label: 'ISO 8601', symbol: 'ISO' },
        ],
    },
    {
        id: 'color',
        name: 'Color',
        units: [
            { id: 'hex-color', label: 'Hex', symbol: '#' },
            { id: 'rgb', label: 'RGB', symbol: 'rgb' },
            { id: 'hsl', label: 'HSL', symbol: 'hsl' },
        ],
    },
];
