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

// The ".py" label is unreadable on small tiles, so it only shows from here up.
const labelMinSize = 48;

interface Props {
    direction: CustomConnectorDirection;
    size: number;
}

export function CustomConnectorIcon({ direction, size }: Props) {
    const { background, foreground } = tileColors[direction];
    const glyphSize = Math.round(size * 0.6);

    return (
        // Decorative, like vendor logos; the tooltip or title names it
        <Box
            sx={(theme) => ({
                width: size,
                height: size,
                borderRadius: `${Math.max(2, Math.round(size / 8))}px`,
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
                {size >= labelMinSize ? (
                    <text
                        x="12"
                        y="17.5"
                        textAnchor="middle"
                        fontFamily="Inter, sans-serif"
                        fontSize="5.5"
                        fontWeight="700"
                        fill={foreground}
                        stroke="none"
                    >
                        .py
                    </text>
                ) : null}
            </svg>
        </Box>
    );
}
