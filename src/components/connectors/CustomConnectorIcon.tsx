import { Box } from '@mui/material';

export type CustomConnectorDirection = 'capture' | 'materialization';

// Captures use Estuary navy and materializations use the logo teal, so the
//  direction reads before the name. The slash takes the other logo color.
const tileColors: Record<
    CustomConnectorDirection,
    { background: string; foreground: string; slash: string }
> = {
    capture: { background: '#04192B', foreground: '#FFFFFF', slash: '#6ED5D6' },
    materialization: {
        background: '#6ED5D6',
        foreground: '#04192B',
        slash: '#3A56CA',
    },
};

interface Props {
    direction: CustomConnectorDirection;
    size: number;
}

export function CustomConnectorIcon({ direction, size }: Props) {
    const { background, foreground, slash } = tileColors[direction];

    // Vendor logos leave whitespace inside their box, so a full-bleed tile
    //  reads larger than them; inset it to match (a 32px tile in a 40px box).
    const tileSize = Math.round(size * 0.8);
    const glyphSize = Math.round(tileSize * 0.62);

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
                    // The light teal tile needs an edge on a light page
                    boxShadow:
                        theme.palette.mode === 'light' &&
                        direction === 'materialization'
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
                    <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
                    <path d="M13.5 5l-3 14" stroke={slash} />
                </svg>
            </Box>
        </Box>
    );
}
