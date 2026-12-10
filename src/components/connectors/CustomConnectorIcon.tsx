import { Box } from '@mui/material';

export type CustomConnectorDirection = 'capture' | 'materialization';

// Captures use Estuary blue and materializations use the logo teal, so the
//  direction reads before the name.
const tileColors: Record<
    CustomConnectorDirection,
    { background: string; foreground: string }
> = {
    capture: { background: '#3A56CA', foreground: '#FFFFFF' },
    materialization: { background: '#6ED5D6', foreground: '#04192B' },
};

interface Props {
    direction: CustomConnectorDirection;
    size: number;
}

export function CustomConnectorIcon({ direction, size }: Props) {
    const { background, foreground } = tileColors[direction];

    // Vendor logos leave whitespace inside their box, so a full-bleed tile
    //  reads larger than them; inset it to match (a 32px tile in a 40px box).
    const tileSize = Math.round(size * 0.8);
    const glyphSize = Math.round(tileSize * 0.8);

    return (
        // Decorative, like vendor logos; the tooltip or title names it
        <Box
            sx={{
                width: size,
                height: size,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <Box
                sx={(theme) => ({
                    width: tileSize,
                    height: tileSize,
                    borderRadius: `${Math.max(2, Math.round(tileSize / 8))}px`,
                    background,
                    boxShadow:
                        theme.palette.mode === 'light'
                            ? 'inset 0 0 0 1px rgba(11,19,30,0.12)'
                            : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                })}
            >
                <svg
                    width={glyphSize}
                    height={glyphSize}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={foreground}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z" />
                    <path d="M14 3v5h5" />
                    <text
                        x="12"
                        y="18"
                        textAnchor="middle"
                        fontFamily="Inter, sans-serif"
                        fontSize="7"
                        fontWeight="700"
                        fill={foreground}
                        stroke="none"
                    >
                        .py
                    </text>
                </svg>
            </Box>
        </Box>
    );
}
